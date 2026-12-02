import assert from 'node:assert/strict'
import test from 'node:test'
import { caixaContain } from '../shared/pdfImagens.mjs'

test('paisagem cabe na largura sem esticar a altura', () => {
  assert.deepEqual(caixaContain(400, 100, 200, 200), { width: 200, height: 50 })
})

test('retrato cabe na altura sem esticar a largura', () => {
  assert.deepEqual(caixaContain(100, 400, 200, 200), { width: 50, height: 200 })
})

test('quadrado preenche o menor lado e permanece 1:1', () => {
  assert.deepEqual(caixaContain(800, 800, 200, 65), { width: 65, height: 65 })
})
