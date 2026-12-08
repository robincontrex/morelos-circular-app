import { expect, test } from 'vitest'
import { construirOficio, generarOficio } from './Oficio'

const p = {
  titulo: 'Contenedor con tapa lejos de la barranca', descripcion: 'Pedimos un contenedor con tapa.',
  categoria: 'barranca', municipio: 'Cuernavaca', colonia: 'Acapantzingo',
}

test('oficio en PDF con vecinos verificados', () => {
  const b = generarOficio(p, [], 12, '6 registros en 3 semanas', { reservaIdentidad: true, contacto: 'correo@ejemplo.com', nombreEntrega: 'Ana' })
  expect(b.type).toBe('application/pdf')
})

test('texto del oficio: respaldo, art. 8, reserva y sin calles', () => {
  const t = construirOficio(p, [{ nombre: 'Ana López', firma_png: null }], 12, '6 registros en 3 semanas',
    { reservaIdentidad: true, contacto: 'correo@ejemplo.com', nombreEntrega: 'Ana' }, new Date('2026-12-08T12:00:00'))
  const todo = t.join('\n')
  expect(todo).toContain('12 vecinos verificados')
  expect(todo).toContain('artículo 8')
  expect(todo).toContain('190')
  expect(todo).not.toMatch(/\b(calle|n[uú]m(ero)?\.?)\s*\d+/i)
})

test('sin reserva no cita el 190', () => {
  const t = construirOficio(p, [], 3, '', { reservaIdentidad: false, contacto: 'x', nombreEntrega: 'Ana' }, new Date())
  expect(t.join('\n')).not.toContain('190')
})
