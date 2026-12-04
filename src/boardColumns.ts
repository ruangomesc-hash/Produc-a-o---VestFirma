import { ordenarColunasComControleQualidade } from './controleQualidade'
import {
  COLUNA_ETAPA_LOGO_SOLICITADA_ID,
  COLUNA_ETAPA_LOGO_SOLICITADA_TITLE,
  COLUNA_ETIQUETA_GERADA_ID,
  COLUNA_ETIQUETA_GERADA_TITLE,
  COLUNA_GERAR_ETIQUETA_ENVIO_ID,
  COLUNA_GERAR_ETIQUETA_ENVIO_TITLE,
  COLUNA_PEDIDO_FEITO_ID,
  COLUNA_PREVIEW_EM_ANDAMENTO_ID,
  DEFAULT_BOARD,
} from './defaultBoard'
import type { BoardState, Column, OrderCard } from './types'

/** Etapa final — pedido já saiu; não deve voltar sozinho para o início. */
export const COLUNA_PEDIDO_ENVIADO_ID = 'pedido-enviado'

/** Depois de Pedido enviado — Shopify cancelado ou não pago/expirado. */
export const COLUNA_CANCELADOS_EXPIRADOS_ID = 'cancelados-expirados'

/** Etapas avançadas protegidas contra “regressão” acidental no merge/sync. */
export const COLUNAS_ETAPA_AVANCADA = new Set([
  'liberado-logistica',
  COLUNA_PEDIDO_ENVIADO_ID,
])

const DEFAULT_COLUMN_IDS = new Set(DEFAULT_BOARD.columns.map((c) => c.id))

/** Garante colunas padrão do fluxo (inclui Pedido enviado) sem remover personalizações. */
export function ensureBoardColumns(columns: Column[] | undefined | null): Column[] {
  const list = [...(columns ?? [])]
  const byId = new Map(list.map((c) => [c.id, c]))

  for (const def of DEFAULT_BOARD.columns) {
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

function aplicarTitulosPadraoColunas(columns: Column[]): Column[] {
  return columns.map((c) => {
    if (c.id === 'logos-recebidas') {
      const t = String(c.title || '').trim()
      if (!t || /^logos recebidas$/i.test(t)) {
        return { ...c, title: 'Logos liberadas para produção' }
      }
    }
    if (c.id === COLUNA_ETAPA_LOGO_SOLICITADA_ID) {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: COLUNA_ETAPA_LOGO_SOLICITADA_TITLE }
    }
    if (c.id === COLUNA_PREVIEW_EM_ANDAMENTO_ID) {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: 'Preview em andamento' }
    }
    if (c.id === COLUNA_GERAR_ETIQUETA_ENVIO_ID) {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: COLUNA_GERAR_ETIQUETA_ENVIO_TITLE }
    }
    if (c.id === COLUNA_ETIQUETA_GERADA_ID) {
      const t = String(c.title || '').trim()
      if (!t) return { ...c, title: COLUNA_ETIQUETA_GERADA_TITLE }
    }
    return c
  })
}

/** Etapa nova entra no fluxo, sempre antes de Pedido enviado. */
export function inserirColunaAntesDePedidoEnviado(columns: Column[], nova: Column): Column[] {
  const list = [...columns]
  const idx = list.findIndex((c) => c.id === COLUNA_PEDIDO_ENVIADO_ID)
  if (idx < 0) {
    list.push(nova)
    return list
  }
  list.splice(idx, 0, nova)
  return list
}

function posicionarFluxoInicial(columns: Column[]): Column[] {
  const list = [...columns]
  const ids = [
    COLUNA_PEDIDO_FEITO_ID,
    COLUNA_ETAPA_LOGO_SOLICITADA_ID,
    COLUNA_PREVIEW_EM_ANDAMENTO_ID,
    'logos-recebidas',
  ]
  const extraidas: Column[] = []
  for (const id of ids) {
    const idx = list.findIndex((c) => c.id === id)
    if (idx >= 0) extraidas.push(...list.splice(idx, 1))
  }
  list.unshift(...extraidas)
  return list
}

function posicionarEtiquetaAntesDeLogistica(columns: Column[]): Column[] {
  const list = [...columns]
  const extraidas: Column[] = []
  for (const id of [COLUNA_GERAR_ETIQUETA_ENVIO_ID, COLUNA_ETIQUETA_GERADA_ID]) {
    const idx = list.findIndex((c) => c.id === id)
    if (idx >= 0) extraidas.push(...list.splice(idx, 1))
  }
  if (!extraidas.length) return list
  const logIdx = list.findIndex((c) => c.id === 'liberado-logistica')
  list.splice(logIdx < 0 ? list.length : logIdx, 0, ...extraidas)
  return list
}

function posicionarCanceladosDepoisDeEnviado(columns: Column[]): Column[] {
  const list = [...columns]
  const idx = list.findIndex((c) => c.id === COLUNA_CANCELADOS_EXPIRADOS_ID)
  if (idx < 0) return list
  const [cancelados] = list.splice(idx, 1)
  const envIdx = list.findIndex((c) => c.id === COLUNA_PEDIDO_ENVIADO_ID)
  list.splice(envIdx < 0 ? list.length : envIdx + 1, 0, cancelados)
  return list
}

export function indiceColuna(board: Pick<BoardState, 'columns'>, columnId: string): number {
  return board.columns.findIndex((c) => c.id === columnId)
}

export function colunaExiste(board: Pick<BoardState, 'columns'>, columnId: string): boolean {
  return indiceColuna(board, columnId) >= 0
}

/** Evita exibir pedido avançado na primeira coluna quando a etapa sumiu do quadro. */
export function resolveCardColumnId(board: BoardState, card: OrderCard): string {
  if (colunaExiste(board, card.columnId)) return card.columnId

  const historico = card.historicoEtapa ?? []
  for (let i = historico.length - 1; i >= 0; i--) {
    const entry = historico[i]
    if (entry?.columnId && colunaExiste(board, entry.columnId)) {
      return entry.columnId
    }
  }

  for (const id of [COLUNA_PEDIDO_ENVIADO_ID, 'liberado-logistica']) {
    if (colunaExiste(board, id)) return id
  }

  const ultima = board.columns.at(-1)?.id
  if (ultima) return ultima
  return board.columns[0]?.id ?? card.columnId
}

function ultimaMudancaEtapaMs(card: OrderCard, columnId: string): number {
  let max = 0
  for (const entry of card.historicoEtapa ?? []) {
    if (entry?.tipo === 'logo' || entry?.tipo === 'qualidade') continue
    if (entry?.columnId !== columnId || !entry.at) continue
    if (entry.tipo === 'criado' && columnId !== card.columnId) continue
    const t = Date.parse(entry.at)
    if (!Number.isNaN(t)) max = Math.max(max, t)
  }
  return max
}

/**
 * Impede que sync/merge antigo jogue pedido de logística/enviado de volta ao início.
 * Retrocesso manual (histórico recente na coluna de destino) continua permitido.
 */
export function impedirRegressaoEtapaNoMerge(
  existing: OrderCard,
  merged: OrderCard,
  columns: Column[],
): OrderCard {
  if (merged.columnId === existing.columnId) return merged
  if (!COLUNAS_ETAPA_AVANCADA.has(existing.columnId)) return merged

  const boardRef = { columns }
  const idxExist = indiceColuna(boardRef, existing.columnId)
  const idxMerged = indiceColuna(boardRef, merged.columnId)
  if (idxExist < 0 || idxMerged < 0 || idxMerged >= idxExist) return merged

  const mudancaExplicita =
    ultimaMudancaEtapaMs(merged, merged.columnId) >
    Math.max(
      ultimaMudancaEtapaMs(existing, existing.columnId),
      ultimaMudancaEtapaMs(existing, merged.columnId),
    )

  if (mudancaExplicita) return merged

  return {
    ...merged,
    columnId: existing.columnId,
    etapaDesde: existing.etapaDesde,
  }
}

export function isColunaPadrao(columnId: string): boolean {
  return DEFAULT_COLUMN_IDS.has(columnId)
}
