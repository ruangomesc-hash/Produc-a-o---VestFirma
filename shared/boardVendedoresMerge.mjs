import { ordenarColunasComControleQualidade } from './controleQualidade.mjs'

/** @param {import('../src/types').Vendedor[]} a */
/** @param {import('../src/types').Vendedor[]} b */
export function mergeVendedoresUnion(a, b) {
  const out = []
  const index = new Map()

  const keysFor = (v) => {
    const keys = [`id:${v.id}`]
    if (v.userId) keys.push(`uid:${v.userId}`)
    if (v.email?.trim()) keys.push(`em:${v.email.trim().toLowerCase()}`)
    return keys
  }

  const upsert = (v) => {
    if (!v?.id) return
    let targetIdx
    for (const k of keysFor(v)) {
      if (index.has(k)) {
        targetIdx = index.get(k)
        break
      }
    }
    if (targetIdx !== undefined) {
      const prev = out[targetIdx]
      const merged = {
        ...prev,
        ...v,
        id: prev.id,
        nome: v.nome?.trim() ? v.nome : prev.nome,
      }
      out[targetIdx] = merged
      for (const k of keysFor(merged)) index.set(k, targetIdx)
      return
    }
    const idx = out.length
    out.push(v)
    for (const k of keysFor(v)) index.set(k, idx)
  }

  for (const v of a ?? []) upsert(v)
  for (const v of b ?? []) upsert(v)
  return out
}

const DEFAULT_COLUMNS = [
  { id: 'pedido-feito', title: 'Pedido feito' },
  { id: 'logo-solicitada', title: 'Logo solicitada' },
  { id: 'preview-em-andamento', title: 'Preview em andamento' },
  { id: 'logos-recebidas', title: 'Logos liberadas para produção' },
  { id: 'logos-producao', title: 'Logos em produção' },
  { id: 'logos-prontas', title: 'Logos prontas' },
  { id: 'controle-qualidade', title: 'Controle de qualidade' },
  { id: 'disponiveis-aplicacao', title: 'Disponíveis para aplicação' },
  { id: 'em-aplicacao', title: 'Em aplicação' },
  { id: 'gerar-etiqueta-envio', title: 'Gerar etiqueta de envio' },
  { id: 'etiqueta-gerada', title: 'Etiqueta gerada' },
  { id: 'liberado-logistica', title: 'Liberado para logística' },
  { id: 'pedido-enviado', title: 'Pedido enviado' },
  { id: 'cancelados-expirados', title: 'Pedidos cancelados / expirados' },
]

export function ensureBoardColumns(columns) {
  const list = [...(columns ?? [])]
  const byId = new Map(list.map((c) => [c.id, c]))
  for (const def of DEFAULT_COLUMNS) {
    if (!byId.has(def.id)) {
      list.push({ ...def })
      byId.set(def.id, def)
    }
  }
  return posicionarCanceladosDepoisDeEnviado(
    posicionarEtiquetaAntesDeLogistica(
      ordenarColunasComControleQualidade(posicionarFluxoInicial(aplicarTitulosPadraoColunas(list))),
    ),
  )
}

function aplicarTitulosPadraoColunas(columns) {
  return columns.map((c) => {
    if (c.id === 'logos-recebidas') {
      const t = String(c.title || '').trim()
      if (!t || /^logos recebidas$/i.test(t)) {
        return { ...c, title: 'Logos liberadas para produção' }
      }
    }
    if (c.id === 'logo-solicitada') {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: 'Logo solicitada' }
    }
    if (c.id === 'preview-em-andamento') {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: 'Preview em andamento' }
    }
    if (c.id === 'gerar-etiqueta-envio') {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: 'Gerar etiqueta de envio' }
    }
    if (c.id === 'etiqueta-gerada') {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: 'Etiqueta gerada' }
    }
    return c
  })
}

function posicionarFluxoInicial(columns) {
  const list = [...columns]
  const ids = ['pedido-feito', 'logo-solicitada', 'preview-em-andamento', 'logos-recebidas']
  const extraidas = []
  for (const id of ids) {
    const idx = list.findIndex((c) => c.id === id)
    if (idx >= 0) extraidas.push(...list.splice(idx, 1))
  }
  list.unshift(...extraidas)
  return list
}

function posicionarEtiquetaAntesDeLogistica(columns) {
  const list = [...columns]
  const extraidas = []
  for (const id of ['gerar-etiqueta-envio', 'etiqueta-gerada']) {
    const idx = list.findIndex((c) => c.id === id)
    if (idx >= 0) extraidas.push(...list.splice(idx, 1))
  }
  if (!extraidas.length) return list
  const logIdx = list.findIndex((c) => c.id === 'liberado-logistica')
  list.splice(logIdx < 0 ? list.length : logIdx, 0, ...extraidas)
  return list
}

function posicionarCanceladosDepoisDeEnviado(columns) {
  const list = [...columns]
  const idx = list.findIndex((c) => c.id === 'cancelados-expirados')
  if (idx < 0) return list
  const [cancelados] = list.splice(idx, 1)
  const envIdx = list.findIndex((c) => c.id === 'pedido-enviado')
  list.splice(envIdx < 0 ? list.length : envIdx + 1, 0, cancelados)
  return list
}

export function mergeBoardShell(existing, incoming) {
  const mergedColumns = ensureBoardColumns(
    incoming?.columns?.length ? incoming.columns : existing?.columns ?? incoming?.columns,
  )
  return {
    columns: mergedColumns,
    vendedores: mergeVendedoresUnion(existing?.vendedores ?? [], incoming?.vendedores ?? []),
    segmentos: incoming?.segmentos?.length ? incoming.segmentos : existing?.segmentos ?? incoming?.segmentos,
  }
}
