import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import Mascota from './Mascota'

test('dibuja solo los accesorios puestos', () => {
  const { container } = render(<Mascota accesorios={['lentes', 'mochila']} />)
  expect(container.querySelector('[data-accesorio="lentes"]')).not.toBeNull()
  expect(container.querySelector('[data-accesorio="mochila"]')).not.toBeNull()
  expect(container.querySelector('[data-accesorio="gorro"]')).toBeNull()
})

test('etapa 0 ya trae la flor de campaña', () => {
  const { container } = render(<Mascota etapa={0} />)
  expect(container.querySelector('[data-capa="flor"]')).not.toBeNull()
})

test('etapa 4 trae corona de flores', () => {
  const { container } = render(<Mascota etapa={4} />)
  expect(container.querySelectorAll('[data-capa="flor-extra"]').length).toBeGreaterThanOrEqual(2)
})

test('acción come pone la clase', () => {
  const { container } = render(<Mascota accion="come" />)
  expect(container.querySelector('svg')!.classList.contains('bugui-come')).toBe(true)
})

test('sin animar no lleva clases de animación', () => {
  const { container } = render(<Mascota animar={false} accion="salta" />)
  const svg = container.querySelector('svg')!
  expect(svg.classList.contains('bugui-anima')).toBe(false)
  expect(svg.classList.contains('bugui-salta')).toBe(false)
})

test('hambre alta pone cara triste', () => {
  const { container } = render(<Mascota animo="feliz" hambre={80} />)
  expect(container.querySelector('[data-capa="boca"]')!.getAttribute('data-forma')).toBe('triste')
})

test('saludo levanta el brazo aunque no haya animación', () => {
  const { container } = render(<Mascota pose="saludo" animar={false} />)
  expect(container.querySelector('[data-capa="brazo-der"]')!.getAttribute('transform')).toMatch(/rotate\(14 /)
})

test('pose normal no levanta el brazo', () => {
  const { container } = render(<Mascota pose="normal" animar={false} />)
  expect(container.querySelector('[data-capa="brazo-der"]')!.getAttribute('transform')).toBeNull()
})
