import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Camara from '../../components/Camara'
import { Encabezado, RequiereCuenta } from '../../components/Comunes'
import { NOMBRE_CATEGORIA, type CategoriaPropuesta } from '../../data/guias'
import { useSesion } from '../../lib/auth'
import { municipioYColonia } from '../../lib/geo-api'
import { SIN_CONEXION, subirFoto, supabase } from '../../lib/supabase'
import { MENSAJE_UBICACION, obtenerUbicacion, redondear } from '../../logic/geo'

export default function NuevaPropuesta() {
  return (
    <main className="pantalla">
      <Encabezado etiqueta="Haz que pase" titulo="Nueva" resaltado="propuesta" />
      <RequiereCuenta motivo="proponer algo"><Formulario /></RequiereCuenta>
    </main>
  )
}

function Formulario() {
  const { usuario } = useSesion()
  const ir = useNavigate()
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categoria, setCategoria] = useState<CategoriaPropuesta>('tiradero')
  const [foto, setFoto] = useState<Blob | null>(null)
  const [camara, setCamara] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    if (titulo.trim().length < 5) { setAviso('Escribe un título de al menos 5 letras.'); return }
    if (!descripcion.trim()) { setAviso('Explica qué proponen.'); return }
    setEnviando(true); setAviso('Ubicando el lugar… debes estar en la zona del problema.')
    const u = await obtenerUbicacion(12000)
    if (!u.ok) { setAviso(MENSAJE_UBICACION[u.motivo]); setEnviando(false); return }
    try {
      const lugar = await municipioYColonia(u.coord)
      const foto_path = foto && usuario ? await subirFoto(usuario.id, 'propuestas', foto) : null
      const { data, error } = await supabase.from('propuestas').insert({
        titulo: titulo.trim(), descripcion: descripcion.trim(), categoria, ...redondear(u.coord),
        municipio: lugar.municipio, colonia: lugar.colonia || null, foto_path,
      }).select('id').single()
      if (error) throw error
      ir(`/participa/propuesta/${data.id}`, { replace: true })
    } catch {
      setAviso(SIN_CONEXION); setEnviando(false)
    }
  }

  if (camara) return <Camara onFoto={(b) => { setFoto(b); setCamara(false) }} onCerrar={() => setCamara(false)} texto="Foto del problema" />

  return (
    <div className="vidrio tarjeta">
      <div className="etiqueta">¿Qué tipo de problema?</div>
      <div className="fila envolver" style={{ margin: '8px 0 14px' }}>
        {(Object.keys(NOMBRE_CATEGORIA) as CategoriaPropuesta[]).map((c) => (
          <button key={c} className={'chip' + (categoria === c ? ' activo' : '')} onClick={() => setCategoria(c)}>{NOMBRE_CATEGORIA[c]}</button>
        ))}
      </div>
      <div className="etiqueta">Título</div>
      <input className="campo" maxLength={120} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Contenedor con tapa lejos de la barranca" />
      <div className="etiqueta" style={{ marginTop: 12 }}>¿Qué proponen y por qué?</div>
      <textarea className="campo" rows={4} maxLength={2000} value={descripcion} onChange={(e) => setDescripcion(e.target.value)}
        placeholder="Cuenta qué pasa, desde cuándo y qué piden. No pongas nombres ni direcciones de personas." />
      <div className="fila" style={{ marginTop: 12 }}>
        <button className="boton secundario" onClick={() => setCamara(true)}>{foto ? '✅ Foto lista, cambiar' : '📸 Agregar foto'}</button>
      </div>
      <p className="chico suave">Se guarda la zona aproximada (unos 100 m), no tu dirección. Antes de publicarse, el equipo la revisa.</p>
      {aviso && <p className="aviso">{aviso}</p>}
      <button className="boton" disabled={enviando} onClick={enviar}>{enviando ? 'Enviando…' : 'Enviar propuesta'}</button>
    </div>
  )
}
