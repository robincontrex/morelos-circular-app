import { useRef, useState } from 'react'
import Mascota, { type AccionBugui } from '../../components/Mascota'
import { useSesion } from '../../lib/auth'
import { configurado, SIN_CONEXION, supabase } from '../../lib/supabase'
import type { Contexto } from '../../logic/clasificar'
import { botesDelJuego, residuoAlAzar, resultadoJugada } from '../../logic/comer'
import type { Etapa } from '../../logic/mascota'

type Props = { contexto: Contexto; etapa: Etapa; puesto: string[]; onComio: () => void }

/** Minijuego: separa bien un residuo y Bugui come. */
export default function DaleDeComer({ contexto, etapa, puesto, onComio }: Props) {
  const { usuario } = useSesion()
  const [residuo, setResiduo] = useState(() => residuoAlAzar(Math.random))
  const [accion, setAccion] = useState<AccionBugui>('nada')
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [nota, setNota] = useState<string | null>(null)
  const [respondido, setRespondido] = useState(false)
  const botes = botesDelJuego(contexto)
  // Cada pregunta tiene su número: una respuesta del servidor que llega tarde no se pega a la siguiente
  const jugada = useRef(0)

  async function elegir(i: number) {
    if (respondido) return
    const r = resultadoJugada(residuo, botes[i], contexto)
    setRespondido(true)
    setMensaje(r.mensaje)
    setAccion(r.acierto ? 'come' : 'niega')
    if (!r.acierto) { setNota(null); return }
    if (!usuario || !configurado) {
      setNota(`Crea tu cuenta para que Bugui se acuerde de que comió.`)
      onComio()
      return
    }
    const esta = jugada.current
    const { data, error } = await supabase.rpc('dar_de_comer')
    if (esta !== jugada.current) return
    if (error) {
      setNota(error.message.includes('comió mucho') ? 'Bugui ya comió mucho hoy, regresa mañana.' : SIN_CONEXION)
      return
    }
    const quedan = typeof data === 'number' ? data : 0
    setNota(quedan > 0 ? `Te quedan ${quedan} comidas hoy.` : 'Ya quedó lleno por hoy.')
    onComio()
  }

  function otro() {
    jugada.current += 1
    setResiduo((r) => residuoAlAzar(Math.random, r.nombre))
    setMensaje(null); setNota(null); setRespondido(false); setAccion('nada')
  }

  return (
    <section className="vidrio tarjeta dale-comer">
      <div className="fila" style={{ gap: 12 }}>
        <Mascota etapa={etapa} accesorios={puesto} tam={96} accion={accion} onAccionTermina={() => setAccion('nada')} />
        <div style={{ flex: 1 }}>
          <div className="etiqueta">Dale de comer a Bugui</div>
          <div style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.2 }}>¿Dónde va: {residuo.nombre.toLowerCase()}?</div>
        </div>
      </div>
      <div className="botes-juego">
        {botes.map((b, i) => (
          <button
            key={b.color}
            className="bote-juego"
            style={{ ['--bote' as string]: b.hex }}
            onClick={() => elegir(i)}
            disabled={respondido}
          >
            <span className="bote-color" />
            {b.nombre}
          </button>
        ))}
      </div>
      {mensaje && <p className={accion === 'niega' || mensaje.startsWith('Ese no') ? 'aviso' : 'ok'} style={{ marginBottom: 4 }}>{mensaje}</p>}
      {nota && <p className="chico suave" style={{ marginTop: 0 }}>{nota}</p>}
      {respondido && <button className="boton" onClick={otro}>Otro residuo</button>}
    </section>
  )
}
