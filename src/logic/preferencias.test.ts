import { expect, test } from 'vitest'
import { AVATAR_INICIAL, PREFS_INICIALES, clasesDePreferencias, leerGuardado } from './preferencias'

test('sin nada guardado usa los valores iniciales', () => {
  expect(leerGuardado(null, PREFS_INICIALES)).toEqual(PREFS_INICIALES)
})

test('un guardado dañado no rompe la app', () => {
  expect(leerGuardado('{no es json', AVATAR_INICIAL)).toEqual(AVATAR_INICIAL)
})

test('mezcla lo guardado con lo inicial', () => {
  const p = leerGuardado(JSON.stringify({ letraGrande: true }), PREFS_INICIALES)
  expect(p.letraGrande).toBe(true)
  expect(p.sinAnimaciones).toBe(false)
})

test('las clases del documento siguen las preferencias', () => {
  expect(clasesDePreferencias({ letraGrande: true, sinAnimaciones: true, leerVoz: false })).toEqual(['letra-grande', 'sin-animaciones'])
  expect(clasesDePreferencias(PREFS_INICIALES)).toEqual([])
})
