import { expect, test } from 'vitest'
import { puntoVigente } from './puntosBase'

const ev = { tipo: 'evento' as const, fecha_inicio: '2026-05-01', fecha_fin: '2026-05-31' }
test('evento visible solo entre sus fechas', () => {
  expect(puntoVigente(ev, new Date('2026-05-10T12:00:00Z'))).toBe(true)
  expect(puntoVigente(ev, new Date('2026-12-08T12:00:00Z'))).toBe(false)
})
test('punto fijo siempre visible', () => {
  expect(puntoVigente({ tipo: 'fijo', fecha_inicio: null, fecha_fin: null }, new Date())).toBe(true)
})
