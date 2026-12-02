/** Encaixa a imagem no quadro sem esticar — igual aos cards (object-fit: contain). */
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

function caixaDoQuadro(img) {
  const parent = img.parentElement
  if (parent) {
    const cs = getComputedStyle(parent)
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
    const w = Math.max(1, parent.clientWidth - padX)
    const h = Math.max(1, parent.clientHeight - padY)
    if (w && h) return { maxW: w, maxH: h }
  }
  return {
    maxW: img.clientWidth || img.naturalWidth || 0,
    maxH: img.clientHeight || img.naturalHeight || 0,
  }
}

export function aplicarContainNaImagem(img) {
  if (!img) return
  const nw = img.naturalWidth || 0
  const nh = img.naturalHeight || 0
  const { maxW, maxH } = caixaDoQuadro(img)
  img.style.width = 'auto'
  img.style.height = 'auto'
  img.style.maxWidth = '100%'
  img.style.maxHeight = '100%'
  img.style.objectFit = 'contain'
  img.style.objectPosition = 'center'
  if (!nw || !nh || !maxW || !maxH) return
  const box = caixaContain(nw, nh, maxW, maxH)
  img.style.width = `${box.width}px`
  img.style.height = `${box.height}px`
}

export function ajustarImagensDaFolha(raiz) {
  if (!raiz?.querySelectorAll) return
  for (const img of raiz.querySelectorAll('img')) aplicarContainNaImagem(img)
}
