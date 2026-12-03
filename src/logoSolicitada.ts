import type { BoardState, OrderCard } from './types'
import {
  aplicarEtapaLogoSolicitada as aplicarEtapaLogoSolicitadaJs,
  COLUNA_ETAPA_LOGO_SOLICITADA_ID as idColuna,
  COLUNA_ETAPA_LOGO_SOLICITADA_TITLE as tituloColuna,
  logoJaSolicitada as logoJaSolicitadaJs,
} from '../shared/logoSolicitada.mjs'

export const COLUNA_ETAPA_LOGO_SOLICITADA_ID = idColuna
export const COLUNA_ETAPA_LOGO_SOLICITADA_TITLE = tituloColuna

export function logoJaSolicitada(
  card: Pick<OrderCard, 'logoSolicitadaEm'> | null | undefined,
): boolean {
  return logoJaSolicitadaJs(card)
}

export function aplicarEtapaLogoSolicitada(board: BoardState): { board: BoardState; changed: boolean } {
  return aplicarEtapaLogoSolicitadaJs(board) as { board: BoardState; changed: boolean }
}

export function isoMaisAntiga(a: string | null | undefined, b: string | null | undefined): string | undefined {
  const ta = Date.parse(a || '')
  const tb = Date.parse(b || '')
  const va = Number.isNaN(ta) ? 0 : ta
  const vb = Number.isNaN(tb) ? 0 : tb
  if (!va && !vb) return undefined
  if (!va) return b || undefined
  if (!vb) return a || undefined
  return va <= vb ? a || undefined : b || undefined
}
