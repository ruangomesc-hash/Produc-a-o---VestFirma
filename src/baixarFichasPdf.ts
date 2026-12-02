/** Gera um PDF A4 a partir da ficha já desenhada. Um pedido baixa o PDF; o lote sai num ZIP. */

import {
  ajustarImagensDaFolha,
  linksDaFolha,
  recorteLinkNaPagina,
  PDF_FOLHA_LARGURA_PX,
} from '../shared/pdfImagens.mjs'
import { zipArquivos } from '../shared/zipArquivos.mjs'

export function nomesArquivoUnicos(nomes: string[]) {
  const usados = new Set<string>()
  return nomes.map((nome) => {
    const base = nome.toLowerCase().endsWith('.pdf') ? nome : `${nome}.pdf`
    let candidato = base
    let extra = 2
    while (usados.has(candidato)) {
      candidato = base.replace(/\.pdf$/i, ` (${extra}).pdf`)
      extra += 1
    }
    usados.add(candidato)
    return candidato
  })
}

export async function pdfDaFolha(folha: HTMLElement) {
  const { default: html2canvas } = await import('html2canvas')
  const { jsPDF } = await import('jspdf')
  await ajustarImagensDaFolha(folha)
  const links = linksDaFolha(folha)
  const canvas = await html2canvas(folha, {
    scale: 2,
    windowWidth: PDF_FOLHA_LARGURA_PX,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })
  const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const img = canvas.toDataURL('image/jpeg', 0.92)
  const imgHeight = (canvas.height * pageWidth) / canvas.width
  const paginas = Math.max(1, Math.ceil((imgHeight - 2) / pageHeight))
  for (let i = 0; i < paginas; i += 1) {
    if (i > 0) pdf.addPage()
    pdf.addImage(img, 'JPEG', 0, -i * pageHeight, pageWidth, imgHeight)
    for (const link of links) {
      const recorte = recorteLinkNaPagina(link, imgHeight, pageWidth, pageHeight, i)
      if (!recorte) continue
      pdf.link(recorte.x, recorte.y, recorte.w, recorte.h, { url: recorte.url })
    }
  }
  return pdf.output('blob')
}

export function baixarArquivos(arquivos: { nome: string; blob: Blob }[]) {
  baixarBlobs(arquivos)
}

export async function baixarZip(nome: string, arquivos: { nome: string; blob: Blob }[]) {
  const blob = await zipArquivos(arquivos)
  const arquivo = nome.toLowerCase().endsWith('.zip') ? nome : `${nome}.zip`
  baixarArquivos([{ nome: arquivo, blob }])
}

function baixarBlobs(arquivos: { nome: string; blob: Blob }[]) {
  const links = arquivos.map((arquivo) => {
    const url = URL.createObjectURL(arquivo.blob)
    const link = document.createElement('a')
    link.href = url
    link.download = arquivo.nome
    link.style.display = 'none'
    document.body.appendChild(link)
    return { link, url }
  })
  for (const item of links) item.link.click()
  window.setTimeout(() => {
    for (const item of links) {
      item.link.remove()
      URL.revokeObjectURL(item.url)
    }
  }, 4000)
}
