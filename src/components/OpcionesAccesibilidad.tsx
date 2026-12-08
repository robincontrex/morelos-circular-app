import { usePreferencias, vozDisponible } from '../lib/preferencias'
import type { Preferencias } from '../logic/preferencias'

const OPCIONES: [keyof Preferencias, string, string][] = [
  ['letraGrande', 'Letra grande', 'Todo se ve más grande y fácil de leer.'],
  ['sinAnimaciones', 'Sin animaciones', 'Quita movimientos y efectos, por si te marean o distraen.'],
  ['leerVoz', 'Leer en voz alta', 'Aparece un botón 🔊 para escuchar los mensajes y las respuestas.'],
]

export default function OpcionesAccesibilidad() {
  const { prefs, setPrefs } = usePreferencias()
  return (
    <div className="opciones-acc">
      {OPCIONES.filter(([k]) => k !== 'leerVoz' || vozDisponible()).map(([k, t, d]) => (
        <label key={k} className="interruptor">
          <span><b>{t}</b><span className="chico suave" style={{ display: 'block' }}>{d}</span></span>
          <input type="checkbox" role="switch" checked={prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} />
        </label>
      ))}
    </div>
  )
}
