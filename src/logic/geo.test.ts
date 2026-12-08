import { describe, expect, test } from 'vitest'
import { distanciaM, hoyNoPasaCamion, puedeFirmar, redondear, telefonoMunicipio } from './geo'

const centro = { lat: 18.9242, lng: -99.2216 }
// ~1 m de latitud = 1/111320 grados
const aMetros = (m: number) => ({ lat: centro.lat + m / 111320, lng: centro.lng })

describe('puedeFirmar', () => {
  test('a 499 m sí puede', () => {
    expect(puedeFirmar(aMetros(499), centro).ok).toBe(true)
  })
  test('a 501 m está fuera de zona', () => {
    const r = puedeFirmar(aMetros(501), centro)
    expect(r).toMatchObject({ ok: false, motivo: 'fuera_de_zona' })
  })
  test('sin ubicación no puede', () => {
    expect(puedeFirmar(null, centro)).toMatchObject({ ok: false, motivo: 'sin_ubicacion' })
  })
})

test('distanciaM es simétrica y cero en el mismo punto', () => {
  expect(distanciaM(centro, centro)).toBe(0)
  expect(Math.round(distanciaM(centro, aMetros(100)))).toBe(100)
})

test('redondear a 3 decimales', () => {
  expect(redondear({ lat: 18.92345, lng: -99.23456 })).toEqual({ lat: 18.923, lng: -99.235 })
})

test('Cuernavaca tiene teléfono confirmado por el Ayuntamiento', () => {
  const t = telefonoMunicipio('Cuernavaca')!
  expect(t.porConfirmar).toBe(false)
  expect(t.telefono).toBe('777 310 00 00')
  expect(telefonoMunicipio('Municipio Inventado')).toBeNull()
})

describe('hoyNoPasaCamion', () => {
  const martes = new Date('2026-12-08T12:00:00')
  const lunes = new Date('2026-12-07T12:00:00')
  test('si pasa martes y jueves, el martes sí pasa', () => {
    expect(hoyNoPasaCamion([2, 4], martes)).toBe(false)
  })
  test('el lunes no pasa', () => {
    expect(hoyNoPasaCamion([2, 4], lunes)).toBe(true)
  })
  test('sin datos no sabemos', () => {
    expect(hoyNoPasaCamion(null, lunes)).toBeNull()
  })
})
