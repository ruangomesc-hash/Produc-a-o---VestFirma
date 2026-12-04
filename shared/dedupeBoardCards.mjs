import { mergeOrderCardFields } from './mergeOrderCard.mjs'
import {
  normalizeNumeroPedido,
  podemVincularPedidos,
  pickLinkedCardId,
  shopifyOrderIdOf,
} from './vincularPedido.mjs'

function shopifyKey(card) {
  const sid = shopifyOrderIdOf(card)
  return sid ? `sid:${sid}` : ''
}

function numeroKey(card) {
  const n = normalizeNumeroPedido(card?.numeroPedido)
  return n ? `num:${n}` : ''
}

function rankColunaManter(columnId) {
  if (columnId === 'pedido-enviado') return 80
  if (columnId === 'liberado-logistica') return 70
  if (columnId === 'etiqueta-gerada') return 65
  if (columnId === 'gerar-etiqueta-envio') return 60
  if (columnId === 'em-aplicacao') return 50
  if (columnId === 'cancelados-expirados') return 15
  if (columnId === 'pedido-feito') return 0
  return 40
}

function mergeVinculados(prev, card) {
  const merged = mergeOrderCardFields(prev, card)
  const sid = shopifyOrderIdOf(merged) || shopifyOrderIdOf(prev) || shopifyOrderIdOf(card)
  const origem =
    prev?.origem === 'shopify' || card?.origem === 'shopify' || sid ? 'shopify' : merged.origem
  const keepPrevCol = rankColunaManter(prev.columnId) >= rankColunaManter(card.columnId)
  const columnId = keepPrevCol ? prev.columnId : card.columnId
  const etapaDesde =
    columnId === prev.columnId ? prev.etapaDesde || merged.etapaDesde : card.etapaDesde || merged.etapaDesde
  return {
    ...merged,
    id: pickLinkedCardId(prev, card),
    columnId,
    etapaDesde,
    shopifyOrderId: sid || merged.shopifyOrderId,
    origem,
  }
}

function indiceParaVincular(kept, card, indexBySid, indexByNumero) {
  const sid = shopifyKey(card)
  if (sid && indexBySid.has(sid)) return indexBySid.get(sid)
  const num = numeroKey(card)
  if (!num) return -1
  if (indexByNumero.has(num)) {
    const i = indexByNumero.get(num)
    if (podemVincularPedidos(kept[i], card)) return i
  }
  for (let i = 0; i < kept.length; i++) {
    if (numeroKey(kept[i]) === num && podemVincularPedidos(kept[i], card)) return i
  }
  return -1
}

/** Une duplicatas da mesma ordem (Shopify ou mesmo número já no kanban) sem apagar o pedido. */
export function dedupeBoardCards(board) {
  const cards = Array.isArray(board?.cards) ? board.cards : []
  if (cards.length < 2) return board
  const kept = []
  const indexBySid = new Map()
  const indexByNumero = new Map()
  for (const card of cards) {
    if (!card) continue
    const i = indiceParaVincular(kept, card, indexBySid, indexByNumero)
    if (i >= 0) {
      kept[i] = mergeVinculados(kept[i], card)
      const sid = shopifyKey(kept[i])
      const num = numeroKey(kept[i])
      if (sid) indexBySid.set(sid, i)
      if (num) indexByNumero.set(num, i)
      continue
    }
    const idx = kept.length
    kept.push(card)
    const sid = shopifyKey(card)
    const num = numeroKey(card)
    if (sid) indexBySid.set(sid, idx)
    if (num && !indexByNumero.has(num)) indexByNumero.set(num, idx)
  }
  if (kept.length === cards.length) return board
  return { ...board, cards: kept }
}
