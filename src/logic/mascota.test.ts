import { expect, test } from 'vitest'
import { alternarPuesto, animoDeHambre, diasDesde, etapaMascota, fraseMascota, hambreDesde } from './mascota'

test('etapas por kilos', () => {
  expect(etapaMascota(0)).toBe(0)
  expect(etapaMascota(0.99)).toBe(0)
  expect(etapaMascota(1)).toBe(1)
  expect(etapaMascota(5)).toBe(2)
  expect(etapaMascota(15)).toBe(3)
  expect(etapaMascota(40)).toBe(4)
  expect(etapaMascota(-3)).toBe(0)
})

test('hambre sube 25 por día', () => {
  const hoy = new Date('2026-12-08T12:00:00Z')
  expect(hambreDesde('2026-12-08T12:00:00Z', hoy)).toBe(0)
  expect(hambreDesde('2026-12-07T12:00:00Z', hoy)).toBe(25)
  expect(hambreDesde('2026-12-06T00:00:00Z', hoy)).toBe(63)
  expect(hambreDesde('2026-11-01T00:00:00Z', hoy)).toBe(100)
  expect(hambreDesde(null, hoy)).toBe(50)
  expect(hambreDesde('no es fecha', hoy)).toBe(50)
  expect(hambreDesde('2026-12-09T00:00:00Z', hoy)).toBe(0)
})

test('ánimo sale del hambre', () => {
  expect(animoDeHambre(0)).toBe('feliz')
  expect(animoDeHambre(39)).toBe('feliz')
  expect(animoDeHambre(40)).toBe('normal')
  expect(animoDeHambre(69)).toBe('normal')
  expect(animoDeHambre(70)).toBe('triste')
})

test('frase triste habla de hambre', () => {
  expect(fraseMascota('triste', 'Ana')).toMatch(/hambre/i)
  expect(fraseMascota('triste', 'Ana')).toMatch(/Ana/)
})

test('días desde una fecha', () => {
  expect(diasDesde('2026-12-01T10:00:00Z', new Date('2026-12-08T10:00:00Z'))).toBe(7)
  expect(diasDesde(null, new Date())).toBeNull()
})

test('la frase depende del ánimo', () => {
  expect(fraseMascota('triste', 'Ana')).toMatch(/Ana/)
})

test('poner y quitar ropa', () => {
  expect(alternarPuesto([], 'gorro')).toEqual(['gorro'])
  expect(alternarPuesto(['gorro', 'lentes'], 'gorro')).toEqual(['lentes'])
  expect(alternarPuesto(['lentes'], 'capa')).toEqual(['lentes', 'capa'])
  expect(alternarPuesto(['lentes', 'lentes'], 'capa')).toEqual(['lentes', 'capa'])
})
