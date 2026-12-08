import { expect, test } from 'vitest'
import { animoMascota, diasDesde, etapaMascota, fraseMascota } from './mascota'

test('etapas por kilos', () => {
  expect(etapaMascota(0)).toBe(0)
  expect(etapaMascota(0.99)).toBe(0)
  expect(etapaMascota(1)).toBe(1)
  expect(etapaMascota(5)).toBe(2)
  expect(etapaMascota(15)).toBe(3)
  expect(etapaMascota(40)).toBe(4)
  expect(etapaMascota(-3)).toBe(0)
})

test('ánimo por días sin actividad', () => {
  expect(animoMascota(0)).toBe('feliz')
  expect(animoMascota(3)).toBe('feliz')
  expect(animoMascota(10)).toBe('normal')
  expect(animoMascota(11)).toBe('triste')
  expect(animoMascota(null)).toBe('normal')
})

test('días desde una fecha', () => {
  expect(diasDesde('2026-12-01T10:00:00Z', new Date('2026-12-08T10:00:00Z'))).toBe(7)
  expect(diasDesde(null, new Date())).toBeNull()
})

test('la frase depende del ánimo', () => {
  expect(fraseMascota('triste', 'Ana')).toMatch(/Ana/)
})
