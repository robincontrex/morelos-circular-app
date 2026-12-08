import { IcoDerecha, IcoQR } from '../../components/Iconos'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AvisoConfig, Encabezado } from '../../components/Comunes'
import { entrarConGoogle, esStaff, pedirCodigo, salir, useSesion, verificarCodigo } from '../../lib/auth'
import { configurado, supabase } from '../../lib/supabase'
import EditorAvatar from '../../components/EditorAvatar'
import EditorColonia from '../../components/EditorColonia'
import OpcionesAccesibilidad from '../../components/OpcionesAccesibilidad'
import { usePreferencias } from '../../lib/preferencias'

function MisAjustes() {
  const { avatar, setAvatar, colonia, setColonia } = usePreferencias()
  return (
    <>
      <details className="vidrio tarjeta" style={{ marginTop: 14 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Tu avatar<IcoDerecha /></summary>
        <EditorAvatar avatar={avatar} onCambio={setAvatar} />
      </details>
      <details className="vidrio tarjeta">
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Tu colonia{colonia ? `: ${[colonia.colonia, colonia.municipio].filter(Boolean).join(', ')}` : ''}<IcoDerecha /></summary>
        <div style={{ height: 10 }} />
        <EditorColonia valor={colonia} onCambio={setColonia} />
      </details>
      <section className="vidrio tarjeta" aria-labelledby="titulo-acc">
        <div id="titulo-acc" style={{ fontWeight: 600 }}>Accesibilidad</div>
        <OpcionesAccesibilidad />
      </section>
    </>
  )
}

function Entrar() {
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const pedir = async () => {
    setError('')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Escribe un correo válido.')
    setOcupado(true)
    try {
      await pedirCodigo(email)
      setEnviado(true)
    } catch (e) {
      setError('No se pudo enviar el correo. Espera un minuto e intenta de nuevo. (' + (e as Error).message + ')')
    } finally {
      setOcupado(false)
    }
  }
  const verificar = async () => {
    setError('')
    setOcupado(true)
    try {
      await verificarCodigo(email, codigo)
    } catch {
      setError('El código no es correcto o ya venció. Revisa tu correo o pide otro.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="vidrio tarjeta">
      <h2 style={{ marginTop: 0 }}>Entra o crea tu cuenta</h2>
      <p className="suave chico">Te mandamos un enlace a tu correo. Si eres de la UAEM, usa tu correo institucional para desbloquear lo de la universidad.</p>
      {!enviado ? (
        <>
          <input className="campo" type="email" inputMode="email" autoComplete="email" placeholder="tucorreo@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <div style={{ height: 10 }} />
          <button className="boton" onClick={pedir} disabled={ocupado}>{ocupado ? 'Enviando…' : 'Mandarme el enlace'}</button>
        </>
      ) : (
        <>
          <p className="ok">Te enviamos un correo a {email}. Ábrelo en este mismo teléfono o compu y toca el enlace para entrar. Revisa también tu carpeta de spam.</p>
          <p className="suave chico">Si en el correo viene un código de 6 dígitos, también puedes escribirlo aquí.</p>
          <div style={{ height: 10 }} />
          <input className="campo" inputMode="numeric" autoComplete="one-time-code" placeholder="Código de 6 dígitos" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
          <div style={{ height: 10 }} />
          <button className="boton" onClick={verificar} disabled={ocupado || codigo.trim().length < 6}>Entrar</button>
          <button className="boton secundario" style={{ marginTop: 8 }} onClick={() => setEnviado(false)}>Usar otro correo</button>
        </>
      )}
      {error && <p className="aviso" style={{ marginTop: 10 }}>{error}</p>}
      <div className="separador" />
      <button className="boton secundario" onClick={() => entrarConGoogle().catch((e) => setError(e.message))}>Entrar con Google</button>
    </div>
  )
}

export default function Perfil() {
  const { usuario, perfil, cargando, recargarPerfil } = useSesion()
  const [nombre, setNombre] = useState('')
  const [guardado, setGuardado] = useState(false)

  const guardar = async () => {
    if (!usuario || nombre.trim().length < 2) return
    await supabase.from('perfiles').update({ nombre: nombre.trim() }).eq('id', usuario.id)
    await recargarPerfil()
    setGuardado(true)
  }

  return (
    <main className="pantalla">
      <Encabezado etiqueta="Tu cuenta" titulo="Mi" resaltado="perfil" />
      {!configurado ? (
        <AvisoConfig />
      ) : cargando ? (
        <p className="suave">Cargando…</p>
      ) : !usuario ? (
        <Entrar />
      ) : (
        <>
          <div className="vidrio tarjeta">
            <div className="etiqueta">Sesión iniciada</div>
            <p style={{ margin: '6px 0' }}><b>{perfil?.nombre}</b></p>
            <p className="suave chico" style={{ margin: 0 }}>{usuario.email}</p>
            <div className="fila envolver" style={{ marginTop: 10 }}>
              {perfil?.es_uaem && <span className="chip activo">Comunidad UAEM</span>}
              {perfil?.rol === 'equipo' && <span className="chip activo">Equipo Morelos Circular</span>}
              {perfil?.rol === 'institucion' && <span className="chip activo">Institución</span>}
            </div>
            {!perfil?.es_uaem && (
              <p className="suave chico">¿Eres de la UAEM? Entra con tu correo @uaem.edu.mx para desbloquear las constancias y el código de 5 colores.</p>
            )}
          </div>
          <div className="vidrio tarjeta">
            <label className="chico suave">¿Cómo quieres que te llamemos?</label>
            <div className="fila" style={{ marginTop: 6 }}>
              <input className="campo" placeholder={perfil?.nombre ?? 'Tu nombre'} value={nombre} onChange={(e) => { setNombre(e.target.value); setGuardado(false) }} />
              <button className="boton chico" onClick={guardar}>Guardar</button>
            </div>
            {guardado && <p className="ok" style={{ marginTop: 8 }}>Listo.</p>}
          </div>
          {esStaff(perfil) && (
            <Link to="/panel" className="boton" style={{ marginBottom: 14 }}>Abrir panel del equipo</Link>
          )}
          <button className="boton secundario" onClick={salir}>Cerrar sesión</button>
        </>
      )}
      <MisAjustes />
      <Link to="/descargar" className="fila-ahora rosa" style={{ marginTop: 14 }}>
        <span className="ico" aria-hidden="true"><IcoQR /></span>
        <div style={{ flex: 1 }}><b>Instala y comparte la app</b><div className="chico">Ponla en tu pantalla de inicio o pásala con un QR</div></div>
        <IcoDerecha />
      </Link>
      <div className="vidrio tarjeta" style={{ marginTop: 14 }}>
        <div className="etiqueta">Aviso de privacidad</div>
        <p className="suave chico">
          Responsable: Equipo 5 Morelos Circular (FCAeI, UAEM). Guardamos tu correo, tu nombre, las fotos que tomas y, al firmar o reportar,
          una ubicación aproximada. Nunca pedimos ni guardamos tu calle o número. Tu avatar, tu colonia y tus opciones de accesibilidad se quedan solo en tu teléfono. Tu nombre solo aparece en un oficio si tú lo decides.
          Las fotos se analizan con la inteligencia artificial de Google (Gemini); en su nivel gratuito Google puede usarlas para mejorar su servicio.
          Para borrar tus datos, escríbenos desde el perfil de Instagram @morelos.circular.
        </p>
      </div>
    </main>
  )
}
