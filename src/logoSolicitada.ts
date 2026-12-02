import type { OrderCard } from './types'

export function logoJaSolicitada(
  card: Pick<OrderCard, 'logoSolicitadaEm'> | null | undefined,
): boolean {
  const em = card?.logoSolicitadaEm
  if (typeof em !== 'string' || !em.trim()) return false
  return !Number.isNaN(Date.parse(em))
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
