import { expect, test } from 'vitest'
import { equivalencias, insigniasDe, puntosDe } from './puntos'

test('puntos ganados menos gastados', () => {
  expect(puntosDe([{ kilos: 2 }], [{ costo: 5 }])).toBe(15)
})
test('nunca negativos', () => {
  expect(puntosDe([], [{ costo: 5 }])).toBe(0)
})
test('insignias por kilos, reportes y firmas', () => {
  const nombres = insigniasDe(10, 0, 0).map((i) => i.nombre)
  expect(nombres).toContain('Héroe del PET')
  expect(nombres).toContain('Separador novato')
  expect(insigniasDe(0, 3, 1).map((i) => i.nombre)).toEqual(expect.arrayContaining(['Guardián de la barranca', 'Vecino activo']))
  expect(insigniasDe(0, 0, 0)).toEqual([])
})
test('equivalencias', () => {
  expect(equivalencias(1)).toEqual({ botellas: 40, diasPromedio: 0.9 })
})
