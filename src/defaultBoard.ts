import type { BoardState } from './types'
import { mesclarSegmentos } from './segmentosEmpresa'
import {
  COLUNA_CONTROLE_QUALIDADE_ID,
  COLUNA_CONTROLE_QUALIDADE_TITLE,
} from './controleQualidade'

const col = (id: string, title: string) => ({ id, title })

/** Pedidos da Shopify entram aqui — ainda sem logo. */
export const COLUNA_PEDIDO_FEITO_ID = 'pedido-feito'

/** Ao lado de Pedido feito — WhatsApp pedindo a logo já foi enviado. */
export const COLUNA_ETAPA_LOGO_SOLICITADA_ID = 'logo-solicitada'
export const COLUNA_ETAPA_LOGO_SOLICITADA_TITLE = 'Logo solicitada'

/** Depois de Pedido feito — preview da arte em andamento. */
export const COLUNA_PREVIEW_EM_ANDAMENTO_ID = 'preview-em-andamento'

/** Depois da aplicação, antes da logística — gerar a etiqueta de envio. */
export const COLUNA_GERAR_ETIQUETA_ENVIO_ID = 'gerar-etiqueta-envio'
export const COLUNA_GERAR_ETIQUETA_ENVIO_TITLE = 'Gerar etiqueta de envio'

/** Etiqueta já saiu — segue para a logística. */
export const COLUNA_ETIQUETA_GERADA_ID = 'etiqueta-gerada'
export const COLUNA_ETIQUETA_GERADA_TITLE = 'Etiqueta gerada'

/** Única coluna onde novos pedidos manuais podem ser criados. */
export const COLUNA_NOVO_PEDIDO_ID = 'logos-recebidas'

/** Coluna padrão onde novos pedidos entram (portal do vendedor e kanban). */
export function colunaParaNovoPedido(board: BoardState): string {
  const col = board.columns.find((c) => c.id === COLUNA_NOVO_PEDIDO_ID)
  if (col) return col.id
  return board.columns[0]?.id ?? COLUNA_NOVO_PEDIDO_ID
}

export const DEFAULT_BOARD: BoardState = {
  columns: [
    col(COLUNA_PEDIDO_FEITO_ID, 'Pedido feito'),
    col(COLUNA_ETAPA_LOGO_SOLICITADA_ID, COLUNA_ETAPA_LOGO_SOLICITADA_TITLE),
    col(COLUNA_PREVIEW_EM_ANDAMENTO_ID, 'Preview em andamento'),
    col(COLUNA_NOVO_PEDIDO_ID, 'Logos liberadas para produção'),
    col('logos-producao', 'Logos em produção'),
    col('logos-prontas', 'Logos prontas'),
    col(COLUNA_CONTROLE_QUALIDADE_ID, COLUNA_CONTROLE_QUALIDADE_TITLE),
    col('disponiveis-aplicacao', 'Disponíveis para aplicação'),
    col('em-aplicacao', 'Em aplicação'),
    col(COLUNA_GERAR_ETIQUETA_ENVIO_ID, COLUNA_GERAR_ETIQUETA_ENVIO_TITLE),
    col(COLUNA_ETIQUETA_GERADA_ID, COLUNA_ETIQUETA_GERADA_TITLE),
    col('liberado-logistica', 'Liberado para logística'),
    col('pedido-enviado', 'Pedido enviado'),
    col('cancelados-expirados', 'Pedidos cancelados / expirados'),
  ],
  cards: [],
  vendedores: [],
  segmentos: mesclarSegmentos([]),
}
