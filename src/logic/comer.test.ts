import { expect, test } from 'vitest'
import { RESIDUOS } from '../data/residuos'
import { bote } from './clasificar'
import { acierta, botesDelJuego, residuoAlAzar, resultadoJugada } from './comer'

test('UAEM tiene 6 opciones (5 colores y especial)', () => {
  expect(botesDelJuego({ uaem: true }).map((b) => b.color)).toEqual(['verde', 'amarillo', 'blanco', 'azul', 'gris', 'morado'])
})

test('municipio junta reciclables en un solo bote', () => {
  expect(botesDelJuego({ uaem: false }).map((b) => b.color)).toEqual(['verde', 'azul', 'gris', 'morado'])
})

test('acierta compara por color del bote', () => {
  const lata = RESIDUOS.find((r) => r.nombre === 'Lata de refresco')!
  expect(acierta(lata, bote('valorizable', { uaem: true }), { uaem: true })).toBe(true)
  expect(acierta(lata, bote('pet', { uaem: true }), { uaem: true })).toBe(false)
  expect(acierta(lata, bote('pet', { uaem: false }), { uaem: false })).toBe(true)
})

test('no repite el residuo anterior', () => {
  const primero = residuoAlAzar(() => 0)
  expect(residuoAlAzar(() => 0, primero.nombre).nombre).not.toBe(primero.nombre)
})

test('mensaje de la jugada', () => {
  const lata = RESIDUOS.find((r) => r.nombre === 'Lata de refresco')!
  const ctx = { uaem: true }
  expect(resultadoJugada(lata, bote('valorizable', ctx), ctx)).toEqual({ acierto: true, mensaje: '¡Ñam! Va en Bote blanco · Otros valorizables.' })
  const mal = resultadoJugada(lata, bote('pet', ctx), ctx)
  expect(mal.acierto).toBe(false)
  expect(mal.mensaje).toBe('Ese no. Lata de refresco va en Bote blanco · Otros valorizables. Vacíala y aplástala.')
})
