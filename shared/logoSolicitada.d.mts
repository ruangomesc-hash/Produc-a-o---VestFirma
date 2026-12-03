export const COLUNA_ETAPA_LOGO_SOLICITADA_ID: string
export const COLUNA_ETAPA_LOGO_SOLICITADA_TITLE: string
export const COLUNA_PEDIDO_FEITO_ID: string

export function logoJaSolicitada(card: { logoSolicitadaEm?: string | null } | null | undefined): boolean

export function aplicarEtapaLogoSolicitada(board: unknown): { board: unknown; changed: boolean }
