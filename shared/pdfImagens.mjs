/** Padrão da ficha: A4 a 96 CSS px, igual em celular, tablet e computador. */
export const PDF_PX_POR_MM = 96 / 25.4
export const PDF_FOLHA_LARGURA_PX = Math.round(210 * PDF_PX_POR_MM)

function pxMm(mm) {
  return Math.round(Number(mm) * PDF_PX_POR_MM)
}

/** Área interna do quadro (sem padding) — não usa a tela do aparelho. */
export const PDF_QUADROS = {
  preview: {
    maxW: PDF_FOLHA_LARGURA_PX - pxMm(13) * 2 - pxMm(4) * 2,
    maxH: pxMm(65) - pxMm(4) * 2,
  },
  miniatura: {
    maxW: pxMm(27) - pxMm(2) * 2,
    maxH: pxMm(24) - pxMm(2) * 2,
  },
}

export function caixaContain(naturalW, naturalH, maxW, maxH) {
  const w = Number(naturalW) || 0
  const h = Number(naturalH) || 0
  const boxW = Number(maxW) || 0
  const boxH = Number(maxH) || 0
  if (!w || !h) return { width: Math.max(1, Math.round(boxW)), height: Math.max(1, Math.round(boxH)) }
  if (!boxW || !boxH) return { width: w, height: h }
  const scale = Math.min(boxW / w, boxH / h)
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  }
}

export function quadroPadraoDaImagem(el) {
  if (el?.closest?.('.logos-pdf-preview')) return { ...PDF_QUADROS.preview }
  if (el?.closest?.('.logos-pdf-miniatura')) return { ...PDF_QUADROS.miniatura }
  return { ...PDF_QUADROS.preview }
}

async function bitmapDesenhavel(img) {
  try {
    const teste = document.createElement('canvas')
    teste.width = 1
    teste.height = 1
    teste.getContext('2d').drawImage(img, 0, 0, 1, 1)
    teste.toDataURL('image/png')
    return img
  } catch {
    /* canvas sujo (CORS) */
  }
  try {
    const res = await fetch(img.currentSrc || img.src, { mode: 'cors', credentials: 'include' })
    if (!res.ok) return null
    return await createImageBitmap(await res.blob())
  } catch {
    return null
  }
}

/** html2canvas estica a foto no box; o bitmap já vai contain no tamanho A4 fixo. */
export async function aplicarContainNaImagem(img) {
  if (!img || img.dataset?.pdfContain === '1') return
  if (img.decode) {
    try {
      await img.decode()
    } catch {
      /* imagem quebrada segue o fluxo */
    }
  }
  const nw = img.naturalWidth || 0
  const nh = img.naturalHeight || 0
  const { maxW, maxH } = quadroPadraoDaImagem(img)
  if (!nw || !nh || !maxW || !maxH) return

  const scale = 2
  const cw = Math.max(1, Math.round(maxW * scale))
  const ch = Math.max(1, Math.round(maxH * scale))
  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  canvas.className = img.className
  canvas.setAttribute('aria-hidden', 'true')
  canvas.dataset.pdfContain = '1'
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, cw, ch)
  const box = caixaContain(nw, nh, cw, ch)
  const fonte = await bitmapDesenhavel(img)
  if (!fonte) return
  ctx.drawImage(
    fonte,
    Math.round((cw - box.width) / 2),
    Math.round((ch - box.height) / 2),
    box.width,
    box.height,
  )
  canvas.style.display = 'block'
  canvas.style.width = `${maxW}px`
  canvas.style.height = `${maxH}px`
  canvas.style.maxWidth = 'none'
  canvas.style.maxHeight = 'none'
  canvas.style.objectFit = 'fill'
  img.replaceWith(canvas)
}

export async function ajustarImagensDaFolha(raiz) {
  if (!raiz?.querySelectorAll) return
  const imgs = [...raiz.querySelectorAll('img')]
  for (const img of imgs) await aplicarContainNaImagem(img)
}

/** Frações da folha (0–1) para cada bloco de arte com link de download. */
export function linksDaFolha(folha) {
  if (!folha?.getBoundingClientRect || !folha.querySelectorAll) return []
  const base = folha.getBoundingClientRect()
  if (!base.width || !base.height) return []
  const saida = []
  for (const bloco of folha.querySelectorAll('.logos-pdf-arquivo')) {
    const ancora = bloco.querySelector('a[href]')
    const href = String(ancora?.href || '').trim()
    if (
      !href ||
      href === '#' ||
      href.startsWith('javascript:') ||
      href.startsWith('blob:') ||
      href.startsWith('data:')
    ) {
      continue
    }
    const r = bloco.getBoundingClientRect()
    if (r.width < 4 || r.height < 4) continue
    saida.push({
      href,
      x: (r.left - base.left) / base.width,
      y: (r.top - base.top) / base.height,
      w: r.width / base.width,
      h: r.height / base.height,
    })
  }
  return saida
}

/** Recorta o link na página A4 (medidas em mm da página). */
export function recorteLinkNaPagina(link, imgHeight, pageWidth, pageHeight, pageIndex) {
  const top = Number(link.y) * imgHeight
  const height = Number(link.h) * imgHeight
  const pageTop = pageIndex * pageHeight
  const clipTop = Math.max(top, pageTop)
  const clipBottom = Math.min(top + height, pageTop + pageHeight)
  if (clipBottom - clipTop < 0.5) return null
  return {
    url: link.href,
    x: Number(link.x) * pageWidth,
    y: clipTop - pageTop,
    w: Number(link.w) * pageWidth,
    h: clipBottom - clipTop,
  }
}
