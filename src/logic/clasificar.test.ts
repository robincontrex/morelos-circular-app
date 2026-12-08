import { describe, expect, test } from 'vitest'
import { bote, buscarResiduo, clasificarConRespaldo } from './clasificar'

describe('buscarResiduo', () => {
  test('botella de agua es PET', () => {
    expect(buscarResiduo('Botella de agua')[0].categoria).toBe('pet')
  })
  test('ignora acentos y mayúsculas', () => {
    expect(buscarResiduo('cascara de platano')[0].categoria).toBe('organico')
  })
  test('texto vacío no regresa nada', () => {
    expect(buscarResiduo('   ')).toEqual([])
  })
  test('pila va a acopio especial', () => {
    expect(buscarResiduo('pila')[0].categoria).toBe('especial')
  })
})

describe('bote', () => {
  test('en la UAEM el PET va al azul', () => {
    expect(bote('pet', { uaem: true }).color).toBe('azul')
  })
  test('fuera de la UAEM el PET va a reciclable', () => {
    expect(bote('pet', { uaem: false }).nombre).toBe('Reciclable')
  })
  test('especial nunca va al bote', () => {
    expect(bote('especial', { uaem: true }).nombre).toBe('Acopio especial (no va al bote)')
  })
})

describe('clasificarConRespaldo', () => {
  const foto = new Blob(['x'], { type: 'image/jpeg' })
  test('si la IA falla regresa ninguna', async () => {
    const r = await clasificarConRespaldo(foto, { uaem: true }, () => Promise.reject(new Error('cuota')))
    expect(r.fuente).toBe('ninguna')
  })
  test('si la IA reconoce algo del catálogo usa el catálogo', async () => {
    const r = await clasificarConRespaldo(foto, { uaem: true }, async () => ({ objeto: 'lata de refresco', categoria: 'no_valorizable' }))
    expect(r.fuente).toBe('catalogo')
    expect(r.categoria).toBe('valorizable')
  })
  test('si no está en el catálogo usa la categoría de la IA', async () => {
    const r = await clasificarConRespaldo(foto, { uaem: true }, async () => ({ objeto: 'cosa rarísima xyz', categoria: 'papel' }))
    expect(r.fuente).toBe('ia')
    expect(r.categoria).toBe('papel')
  })
})

test('la IA no está segura (categoria null): no inventa bote', async () => {
  const r = await clasificarConRespaldo(new Blob(), { uaem: true }, async () => ({ objeto: 'cosa rara xyz', categoria: null as never }))
  expect(r.fuente).toBe('ninguna')
})
