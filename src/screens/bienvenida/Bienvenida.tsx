import { useState } from 'react'
import EditorAvatar from '../../components/EditorAvatar'
import EditorColonia from '../../components/EditorColonia'
import OpcionesAccesibilidad from '../../components/OpcionesAccesibilidad'
import { usePreferencias } from '../../lib/preferencias'

const PASOS = ['Tu avatar', 'Tu colonia', 'Cómo prefieres usar la app'] as const

/** Primera vez que se abre la app: avatar inclusivo, colonia y accesibilidad. Todo se puede cambiar después en Mi perfil. */
export default function Bienvenida() {
  const { avatar, setAvatar, colonia, setColonia, terminarBienvenida } = usePreferencias()
  const [paso, setPaso] = useState(0)
  const ultimo = paso === PASOS.length - 1
  return (
    <div className="bienvenida" role="dialog" aria-modal="true" aria-labelledby="bienvenida-titulo">
      <main className="pantalla" style={{ paddingBottom: 32 }}>
        <div className="etiqueta">Paso {paso + 1} de {PASOS.length}</div>
        <h1 id="bienvenida-titulo" className="titulo">{paso === 0 ? <>Hazlo <b>a tu manera</b></> : PASOS[paso]}</h1>
        <p className="subtitulo">
          {paso === 0 && 'Arma tu avatar como tú quieras. Aquí cabemos todas y todos.'}
          {paso === 1 && '¿En qué colonia estás? Así te decimos quién atiende en tu zona.'}
          {paso === 2 && 'Elige lo que te ayude. Puedes cambiarlo cuando quieras en Mi perfil.'}
        </p>
        <div className="vidrio tarjeta">
          {paso === 0 && <EditorAvatar avatar={avatar} onCambio={setAvatar} />}
          {paso === 1 && <EditorColonia valor={colonia} onCambio={setColonia} />}
          {paso === 2 && <OpcionesAccesibilidad />}
        </div>
        <button className="boton" onClick={() => (ultimo ? terminarBienvenida() : setPaso(paso + 1))}>{ultimo ? 'Empezar' : 'Siguiente'}</button>
        <div className="fila" style={{ marginTop: 8 }}>
          {paso > 0 && <button className="boton secundario" onClick={() => setPaso(paso - 1)}>Atrás</button>}
          {!ultimo && <button className="boton secundario" onClick={() => setPaso(paso + 1)}>Saltar</button>}
        </div>
      </main>
    </div>
  )
}
