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

function caixaDoQuadro(el) {
  const parent = el.parentElement
  if (parent) {
    const cs = getComputedStyle(parent)
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
    const w = Math.max(1, Math.round(parent.clientWidth - padX))
    const h = Math.max(1, Math.round(parent.clientHeight - padY))
    if (w && h) return { maxW: w, maxH: h }
  }
  return {
    maxW: Math.round(el.clientWidth || el.naturalWidth || 0),
    maxH: Math.round(el.clientHeight || el.naturalHeight || 0),
  }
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

/** html2canvas estica a foto no box do elemento; pintamos contain no bitmap para o estique virar identidade. */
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
  const { maxW, maxH } = caixaDoQuadro(img)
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
