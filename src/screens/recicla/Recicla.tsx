import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Encabezado } from '../../components/Comunes'
import Mapa from './Mapa'
import MiImpacto from './MiImpacto'
import Premios from './Premios'
import Programas from './Programas'
import Wrapped from './Wrapped'

type Pestana = 'mapa' | 'impacto' | 'premios' | 'programas'
const PESTANAS: [Pestana, string][] = [['mapa', 'Mapa'], ['impacto', 'Mi impacto'], ['premios', 'Premios'], ['programas', 'Programas']]

export default function Recicla() {
  const [p, setP] = useState<Pestana>(((useLocation().state as { p?: Pestana } | null)?.p) ?? 'mapa')
  const [wrapped, setWrapped] = useState(false)
  return (
    <main className="pantalla">
      <Encabezado etiqueta="Recicla" titulo="¿Dónde lo" resaltado="llevo?" />
      {wrapped ? <Wrapped onCerrar={() => setWrapped(false)} /> : (
        <>
          <div className="pestanas vidrio">
            {PESTANAS.map(([id, t]) => (
              <button key={id} className={p === id ? 'activo' : ''} onClick={() => setP(id)}>{t}</button>
            ))}
          </div>
          {p === 'mapa' && <Mapa />}
          {p === 'impacto' && <MiImpacto onWrapped={() => setWrapped(true)} onPremios={() => setP('premios')} />}
          {p === 'premios' && <Premios />}
          {p === 'programas' && <Programas />}
        </>
      )}
    </main>
  )
}
