export const COLUNA_ETAPA_LOGO_SOLICITADA_ID = 'logo-solicitada'
export const COLUNA_ETAPA_LOGO_SOLICITADA_TITLE = 'Logo solicitada'
export const COLUNA_PEDIDO_FEITO_ID = 'pedido-feito'

export function logoJaSolicitada(card) {
  const em = card?.logoSolicitadaEm
  if (typeof em !== 'string' || !em.trim()) return false
  return !Number.isNaN(Date.parse(em))
}

/**
 * Pedidos em Pedido feito que já tiveram o WhatsApp enviado passam para a coluna ao lado.
 * Não apaga pedido.
 */
export function aplicarEtapaLogoSolicitada(board) {
  const columnsIn = Array.isArray(board?.columns) ? board.columns : []
  const cardsIn = Array.isArray(board?.cards) ? board.cards : []
  const temColuna = columnsIn.some((col) => col?.id === COLUNA_ETAPA_LOGO_SOLICITADA_ID)
  if (!temColuna) {
    return { board, changed: false }
  }
  const agora = new Date().toISOString()
  let changed = false
  const cards = cardsIn.map((card) => {
    if (!card || card.columnId !== COLUNA_PEDIDO_FEITO_ID || !logoJaSolicitada(card)) return card
    changed = true
    const histId = `logo-solicitada-col-${card.id}`
    const historico = Array.isArray(card.historicoEtapa) ? [...card.historicoEtapa] : []
    if (!historico.some((entry) => entry?.id === histId)) {
      historico.push({
        id: histId,
        tipo: 'movido',
        columnId: COLUNA_ETAPA_LOGO_SOLICITADA_ID,
        columnTitle: COLUNA_ETAPA_LOGO_SOLICITADA_TITLE,
        at: agora,
        fromColumnId: COLUNA_PEDIDO_FEITO_ID,
        fromColumnTitle: 'Pedido feito',
        detalhe: 'Mensagem pedindo a logo já enviada. Entrou em Logo solicitada.',
      })
    }
    return {
      ...card,
      columnId: COLUNA_ETAPA_LOGO_SOLICITADA_ID,
      etapaDesde: agora,
      historicoEtapa: historico,
    }
  })
  return { board: { ...board, cards }, changed }
}
