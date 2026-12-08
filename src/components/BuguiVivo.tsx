import { useEffect, useState, type ComponentProps } from 'react'
import Mascota, { type AccionBugui } from './Mascota'

const MOVIMIENTOS: AccionBugui[] = ['salta', 'saluda', 'niega', 'salta', 'saluda']

/** Bugui que se mueve solo de vez en cuando y reacciona cuando lo tocas. */
export default function BuguiVivo(props: Omit<ComponentProps<typeof Mascota>, 'accion' | 'onAccionTermina'> & { cada?: number }) {
  const { cada = 5200, ...resto } = props
  const [accion, setAccion] = useState<AccionBugui>('nada')
  useEffect(() => {
    const t = setInterval(() => setAccion((a) => (a === 'nada' ? MOVIMIENTOS[Math.floor(Math.random() * MOVIMIENTOS.length)] : a)), cada)
    return () => clearInterval(t)
  }, [cada])
  const tocar = () => setAccion(accion === 'salta' ? 'saluda' : 'salta')
  return (
    <button type="button" className="bugui-boton" onClick={tocar} aria-label="Toca a Bugui">
      <Mascota {...resto} accion={accion} onAccionTermina={() => setAccion('nada')} />
    </button>
  )
}
