import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Encabezado } from '../../components/Comunes'
import HazQuePase from './HazQuePase'
import QuienHaceQue from './QuienHaceQue'
import ReporteRapido from './ReporteRapido'

type Pestana = 'reportar' | 'haz' | 'quien'
const PESTANAS: [Pestana, string][] = [['haz', 'Haz que pase'], ['reportar', 'Reportar'], ['quien', '¿Quién hace qué?']]

export default function Participa() {
  const [p, setP] = useState<Pestana>(((useLocation().state as { p?: Pestana } | null)?.p) ?? 'haz')
  return (
    <main className="pantalla">
      <Encabezado etiqueta="Participa" titulo="Tu colonia," resaltado="tu voz" />
      <div className="pestanas vidrio">
        {PESTANAS.map(([id, t]) => <button key={id} className={p === id ? 'activo' : ''} onClick={() => setP(id)}>{t}</button>)}
      </div>
      {p === 'reportar' && <ReporteRapido />}
      {p === 'haz' && <HazQuePase />}
      {p === 'quien' && <QuienHaceQue />}
    </main>
  )
}
