import { expect, test } from 'vitest'
import { ayudantiaDe } from './ayudantias'

test('Chamilpa tiene ayudantía electa en Cuernavaca', () => {
  const a = ayudantiaDe('Cuernavaca', 'San Lorenzo Chamilpa')!
  expect(a.poblado).toBe('San Lorenzo Chamilpa')
  expect(a.fuente).toMatch(/2025/)
})

test('reconoce la colonia aunque venga sin acentos ni el santo', () => {
  expect(ayudantiaDe('Cuernavaca', 'Acapantzingo')?.poblado).toBe('San Miguel Acapantzingo')
  expect(ayudantiaDe('cuernavaca', 'Amatitlan')?.poblado).toBe('Amatitlán')
  expect(ayudantiaDe('Cuernavaca', 'Ahuatepec')?.poblado).toBe('Ahuatepec')
})

test('una colonia sin ayudantía o de otro municipio regresa null', () => {
  expect(ayudantiaDe('Cuernavaca', 'Vista Hermosa')).toBeNull()
  expect(ayudantiaDe('Jiutepec', 'Chamilpa')).toBeNull()
  expect(ayudantiaDe('Cuernavaca', '')).toBeNull()
})
