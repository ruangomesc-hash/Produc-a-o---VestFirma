import assert from 'node:assert/strict'
import test from 'node:test'
import { ensureBoardColumns } from '../shared/boardVendedoresMerge.mjs'

test('etiquetas ficam antes de Liberado para logística: gerar, depois gerada', () => {
  const columns = ensureBoardColumns([
    { id: 'pedido-feito', title: 'Pedido feito' },
    { id: 'em-aplicacao', title: 'Em aplicação' },
    { id: 'liberado-logistica', title: 'Liberado para logística' },
    { id: 'pedido-enviado', title: 'Pedido enviado' },
  ])
  const ids = columns.map((col) => col.id)
  const gerar = ids.indexOf('gerar-etiqueta-envio')
  const gerada = ids.indexOf('etiqueta-gerada')
  const logistica = ids.indexOf('liberado-logistica')
  const aplicacao = ids.indexOf('em-aplicacao')
  assert.ok(gerar >= 0)
  assert.ok(gerada >= 0)
  assert.equal(columns[gerar].title, 'Gerar etiqueta de envio')
  assert.equal(columns[gerada].title, 'Etiqueta gerada')
  assert.equal(gerar, gerada - 1)
  assert.equal(gerada, logistica - 1)
  assert.ok(aplicacao < gerar)
})
