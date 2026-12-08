import { expect, test } from 'vitest'
import { diasSinRespuesta, siguientePaso } from './peticion'

test('días sin respuesta desde la entrega', () => {
  expect(diasSinRespuesta('2026-11-23', new Date('2026-12-08T12:00:00'))).toBe(15)
})
test('fecha futura cuenta 0', () => {
  expect(diasSinRespuesta('2027-01-10', new Date('2026-12-08T12:00:00'))).toBe(0)
})
test('fecha inválida da null', () => {
  expect(diasSinRespuesta('xx', new Date())).toBeNull()
  expect(diasSinRespuesta(null, new Date())).toBeNull()
})
test('siguiente paso según los días', () => {
  expect(siguientePaso(3)).toBe('esperar')
  expect(siguientePaso(15)).toBe('recordatorio')
  expect(siguientePaso(30)).toBe('escalar')
})
