import assert from 'node:assert/strict'
import test from 'node:test'
import {
  caixaContain,
  PDF_FOLHA_LARGURA_PX,
  PDF_QUADROS,
  quadroPadraoDaImagem,
  recorteLinkNaPagina,
} from '../shared/pdfImagens.mjs'

test('paisagem cabe na largura sem esticar a altura', () => {
  assert.deepEqual(caixaContain(400, 100, 200, 200), { width: 200, height: 50 })
})

test('retrato cabe na altura sem esticar a largura', () => {
  assert.deepEqual(caixaContain(100, 400, 200, 200), { width: 50, height: 200 })
})

test('quadrado preenche o menor lado e permanece 1:1', () => {
  assert.deepEqual(caixaContain(800, 800, 200, 65), { width: 65, height: 65 })
})

test('folha A4 tem largura fixa (não depende do aparelho)', () => {
  assert.equal(PDF_FOLHA_LARGURA_PX, 794)
})

test('quadros de preview e miniatura são constantes', () => {
  assert.equal(PDF_QUADROS.preview.maxW, 666)
  assert.equal(PDF_QUADROS.preview.maxH, 216)
  assert.equal(PDF_QUADROS.miniatura.maxW, 86)
  assert.equal(PDF_QUADROS.miniatura.maxH, 75)
})

test('recorte do botão de download cai na página certa do A4', () => {
  const link = { href: 'https://exemplo.test/api/images/a.png?download=1', x: 0.1, y: 0.8, w: 0.8, h: 0.05 }
  const imgHeight = 400
  const pageHeight = 297
  const pageWidth = 210
  assert.equal(recorteLinkNaPagina(link, imgHeight, pageWidth, pageHeight, 0), null)
  const pagina2 = recorteLinkNaPagina(link, imgHeight, pageWidth, pageHeight, 1)
  assert.ok(pagina2)
  assert.equal(pagina2.url, link.href)
  assert.equal(pagina2.x, 21)
  assert.ok(pagina2.y >= 0)
  assert.ok(pagina2.y + pagina2.h <= pageHeight)
})

test('quadroPadraoDaImagem usa o tipo do quadro, não a tela', () => {
  const preview = { closest: (sel) => (sel === '.logos-pdf-preview' ? {} : null) }
  const mini = { closest: (sel) => (sel === '.logos-pdf-miniatura' ? {} : null) }
  assert.deepEqual(quadroPadraoDaImagem(preview), PDF_QUADROS.preview)
  assert.deepEqual(quadroPadraoDaImagem(mini), PDF_QUADROS.miniatura)
})
