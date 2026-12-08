import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

let resolver: (v: { data: number; error: null }) => void = () => {}
vi.mock('../../lib/supabase', () => ({
  configurado: true,
  SIN_CONEXION: 'sin conexión',
  supabase: { rpc: () => new Promise((r) => { resolver = r }) },
}))
vi.mock('../../lib/auth', () => ({ useSesion: () => ({ usuario: { id: 'u' } }) }))
vi.mock('../../logic/comer', async (orig) => {
  const real = await orig<typeof import('../../logic/comer')>()
  const pila = { nombre: 'Pila', sinonimos: [], categoria: 'especial' as const, consejo: 'Llévala al acopio.' }
  return { ...real, residuoAlAzar: (_a: () => number, anterior?: string) => (anterior === 'Pila' ? { ...pila, nombre: 'Foco' } : pila) }
})

import DaleDeComer from './DaleDeComer'

test('una respuesta tardía no se pega a la siguiente pregunta', async () => {
  const onComio = vi.fn()
  render(<DaleDeComer contexto={{ uaem: true }} etapa={0} puesto={[]} onComio={onComio} />)
  fireEvent.click(screen.getByText('Acopio especial (no va al bote)'))
  fireEvent.click(screen.getByText('Otro residuo'))
  await act(async () => { resolver({ data: 3, error: null }) })
  expect(screen.queryByText(/Te quedan/)).toBeNull()
  expect(onComio).not.toHaveBeenCalled()
})
