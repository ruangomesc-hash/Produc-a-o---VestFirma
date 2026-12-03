import assert from 'node:assert/strict'
import test from 'node:test'
import { mergeOrderCardFields } from '../shared/mergeOrderCard.mjs'
import { aplicarEtapaLogoSolicitada } from '../shared/logoSolicitada.mjs'

function card(extra = {}) {
  return {
    id: 'p1',
    columnId: 'pedido-feito',
    cliente: 'Ana',
    whatsappCliente: '47999999999',
    vendedorId: null,
    segmentoId: null,
    quantidade: 1,
    numeroPedido: '1104',
    canal: 'ecommerce',
    endereco: '',
    dataPedido: '2026-12-01',
    dataPagamento: '',
    logoEnviadaCliente: [],
    logoProntaImpressao: [],
    previewAprovacaoCliente: [],
    localLogo: null,
    etapaDesde: '2026-12-01T12:00:00.000Z',
    createdAt: '2026-12-01T12:00:00.000Z',
    historicoEtapa: [],
    comentarios: [],
    ...extra,
  }
}

test('merge guarda a primeira solicitação de logo e não apaga', () => {
  const primeira = '2026-12-02T10:00:00.000Z'
  const unido = mergeOrderCardFields(card({ logoSolicitadaEm: primeira }), card())
  assert.equal(unido.logoSolicitadaEm, primeira)
  const maisNova = mergeOrderCardFields(
    card({ logoSolicitadaEm: primeira }),
    card({ logoSolicitadaEm: '2026-12-02T18:00:00.000Z' }),
  )
  assert.equal(maisNova.logoSolicitadaEm, primeira)
})

test('pedido com WhatsApp enviado sai de Pedido feito para a coluna Logo solicitada', () => {
  const board = {
    columns: [
      { id: 'pedido-feito', title: 'Pedido feito' },
      { id: 'logo-solicitada', title: 'Logo solicitada' },
    ],
    cards: [
      card({ columnId: 'pedido-feito', logoSolicitadaEm: '2026-12-02T10:00:00.000Z' }),
      card({ id: 'p2', columnId: 'pedido-feito', numeroPedido: '1105' }),
    ],
  }
  const { board: next, changed } = aplicarEtapaLogoSolicitada(board)
  assert.equal(changed, true)
  assert.equal(next.cards[0].columnId, 'logo-solicitada')
  assert.equal(next.cards[1].columnId, 'pedido-feito')
})
