export const PDF_PX_POR_MM: number
export const PDF_FOLHA_LARGURA_PX: number
export const PDF_QUADROS: {
  preview: { maxW: number; maxH: number }
  miniatura: { maxW: number; maxH: number }
}

export function caixaContain(
  naturalW: number,
  naturalH: number,
  maxW: number,
  maxH: number,
): { width: number; height: number }

export function quadroPadraoDaImagem(el: Element | null | undefined): { maxW: number; maxH: number }

export function aplicarContainNaImagem(img: HTMLImageElement | null | undefined): Promise<void>

export function ajustarImagensDaFolha(raiz: ParentNode | null | undefined): Promise<void>

export function linksDaFolha(folha: Element | null | undefined): Array<{
  href: string
  x: number
  y: number
  w: number
  h: number
}>

export function recorteLinkNaPagina(
  link: { href: string; x: number; y: number; w: number; h: number },
  imgHeight: number,
  pageWidth: number,
  pageHeight: number,
  pageIndex: number,
): { url: string; x: number; y: number; w: number; h: number } | null
