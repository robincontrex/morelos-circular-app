import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { ProveedorPreferencias, usePreferencias } from '../../lib/preferencias'
import Bienvenida from './Bienvenida'

function Prueba() {
  const { bienvenidaHecha } = usePreferencias()
  return bienvenidaHecha ? <p>Adentro</p> : <Bienvenida />
}

beforeEach(() => localStorage.clear())
afterEach(cleanup)

test('la primera vez pide avatar y deja elegir silla de ruedas', () => {
  render(<ProveedorPreferencias><Prueba /></ProveedorPreferencias>)
  expect(screen.getByRole('dialog')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Silla de ruedas' }))
  expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/silla de ruedas/)
  expect(JSON.parse(localStorage.getItem('mc-avatar')!).apoyo).toBe('silla')
})

test('al terminar los 3 pasos ya no vuelve a salir y guarda la letra grande', () => {
  render(<ProveedorPreferencias><Prueba /></ProveedorPreferencias>)
  fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
  fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
  fireEvent.click(screen.getByRole('switch', { name: /Letra grande/ }))
  expect(document.documentElement.classList.contains('letra-grande')).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Empezar' }))
  expect(screen.getByText('Adentro')).toBeTruthy()
  expect(localStorage.getItem('mc-bienvenida')).toBe('1')
})
