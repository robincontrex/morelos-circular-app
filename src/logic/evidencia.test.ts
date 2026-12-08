import { expect, test } from 'vitest'
import { resumenEvidencia } from './evidencia'

// 3 semanas, martes y jueves: 2026-11-17 (mar) … 2026-12-03 (jue)
const fechas = ['2026-11-17', '2026-11-19', '2026-11-24', '2026-11-26', '2026-12-01', '2026-12-03']
const registros = fechas.map((f) => ({ creado: `${f}T15:00:00Z` }))

test('resume días frecuentes y lo cercano', () => {
  const r = resumenEvidencia(registros, [{ tipo: 'kinder', distancia: 80 }, { tipo: 'barranca', distancia: 40 }])
  expect(r).toContain('6 registros en 3 semanas')
  expect(r).toContain('martes y jueves')
  expect(r).toContain('80 m de un kínder')
})

test('sin patrón de días no inventa', () => {
  const r = resumenEvidencia([{ creado: '2026-12-01T15:00:00Z' }, { creado: '2026-12-02T15:00:00Z' }, { creado: '2026-12-03T15:00:00Z' }], [])
  expect(r).not.toContain('sobre todo')
})

test('sin registros', () => {
  expect(resumenEvidencia([], [])).toBe('Aún no hay registros de evidencia.')
})

test('escuela lejana no se menciona', () => {
  expect(resumenEvidencia(registros, [{ tipo: 'escuela', distancia: 400 }])).not.toContain('escuela')
})
