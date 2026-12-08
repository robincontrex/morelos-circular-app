import { expect, test } from 'vitest'
import { correoPropaem, mensajeReporte, rutaReporte } from './rutaReporte'

test('tiradero en Cuernavaca va al Ayuntamiento al 777 310 00 00', () => {
  const r = rutaReporte('tiradero', 'Cuernavaca')
  expect(r.quien).toMatch(/Ayuntamiento de Cuernavaca/)
  expect(r.telefono).toBe('777 310 00 00')
  expect(r.porConfirmar).toBe(false)
})

test('basura en barranca va a PROPAEM con teléfono y correo', () => {
  const r = rutaReporte('barranca', 'Temixco')
  expect(r.quien).toMatch(/PROPAEM/)
  expect(r.telefono).toBe('777 317 55 99')
  expect(r.correo).toBe('denuncias.propaem@morelos.gob.mx')
})

test('quema avisa del 911 si hay fuego', () => {
  expect(rutaReporte('quema', 'Cuernavaca').nota).toMatch(/911/)
})

test('tiradero en un municipio sin número conocido manda a la ayudantía', () => {
  const r = rutaReporte('tiradero', 'Huitzilac')
  expect(r.telefono).toBeNull()
  expect(r.nota).toMatch(/ayudant/i)
})

test('el mensaje lleva qué, dónde, cuándo y pide folio, sin datos personales', () => {
  const m = mensajeReporte({ problema: 'tiradero', tipo: 'Llantas', colonia: 'Chamilpa', municipio: 'Cuernavaca', cerca: 'la escuela Benito Juárez', fecha: new Date(2026, 11, 8, 9, 5) })
  expect(m).toMatch(/llantas/)
  expect(m).toMatch(/Chamilpa, Cuernavaca/)
  expect(m).toMatch(/escuela Benito Juárez/)
  expect(m).toMatch(/8 de diciembre de 2026/)
  expect(m).toMatch(/folio/)
})

test('el correo a PROPAEM va codificado en el enlace', () => {
  const url = correoPropaem('Basura en barranca', 'Hola & gracias')
  expect(url.startsWith('mailto:denuncias.propaem@morelos.gob.mx?subject=')).toBe(true)
  expect(url).toContain('Hola%20%26%20gracias')
})
