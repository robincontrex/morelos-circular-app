import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Camara from '../../components/Camara'
import Firma from '../../components/Firma'
import { AvisoConfig, Cargando, Encabezado, PorConfirmar, fechaCorta } from '../../components/Comunes'
import { guiaPara, NOMBRE_CATEGORIA, type CategoriaPropuesta } from '../../data/guias'
import { useSesion } from '../../lib/auth'
import { lugaresCercanos, type Cercano } from '../../lib/geo-api'
import { configurado, iaLeerFecha, SIN_CONEXION, subirFoto, supabase, urlFoto } from '../../lib/supabase'
import { resumenEvidencia } from '../../logic/evidencia'
import { MENSAJE_UBICACION, obtenerUbicacion, puedeFirmar, RADIO_ZONA_M, redondear } from '../../logic/geo'
import { CONSEJO_PASO, diasSinRespuesta, siguientePaso } from '../../logic/peticion'
import { ESTADO } from './HazQuePase'
import { generarOficio } from './Oficio'

type Detalle = {
  id: string; soy_autor: boolean; titulo: string; descripcion: string; categoria: CategoriaPropuesta; estado: string
  lat: number; lng: number; municipio: string | null; colonia: string | null; foto_path: string | null
  fecha_entrega: string | null; respuesta: string | null; autoridad: string | null
}
type Registro = { id: string; foto_path: string; creado: string }
type Jornada = { id: string; titulo: string; fecha: string; lugar: string | null }

async function aDataUrl(url: string): Promise<string | null> {
  try {
    const b = await (await fetch(url)).blob()
    return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(b) })
  } catch { return null }
}

export default function Propuesta() {
  const { id } = useParams()
  const { usuario } = useSesion()
  const [p, setP] = useState<Detalle | null>(null)
  const [noExiste, setNoExiste] = useState(false)
  const [total, setTotal] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [cercanos, setCercanos] = useState<Cercano[]>([])
  const [yaFirme, setYaFirme] = useState(false)
  const [jornadas, setJornadas] = useState<Jornada[]>([])
  const [conteoAsist, setConteoAsist] = useState<Record<string, number>>({})
  const [misJornadas, setMisJornadas] = useState<string[]>([])
  const [version, setVersion] = useState(0)
  const [aviso, setAviso] = useState<string | null>(null)
  const [camara, setCamara] = useState<null | 'evidencia' | 'acuse'>(null)
  const recargar = () => setVersion((v) => v + 1)

  useEffect(() => {
    if (!configurado || !id) return
    supabase.from('propuestas_publicas').select('*').eq('id', id).maybeSingle().then(({ data, error }) => {
      if (error) setAviso(SIN_CONEXION)
      else if (!data) setNoExiste(true)
      else setP(data as Detalle)
    })
    supabase.from('conteo_firmas').select('total').eq('propuesta', id).maybeSingle().then(({ data }) => setTotal(data?.total ?? 0))
    supabase.from('bitacora_publica').select('id,foto_path,creado').eq('propuesta', id).order('creado', { ascending: false }).then(({ data }) => setRegistros((data ?? []) as Registro[]))
    supabase.from('jornadas').select('id,titulo,fecha,lugar').eq('propuesta', id).order('fecha').then(({ data }) => setJornadas((data ?? []) as Jornada[]))
    supabase.from('conteo_asistentes').select('jornada,total').then(({ data }) => setConteoAsist(Object.fromEntries((data ?? []).map((c: { jornada: string; total: number }) => [c.jornada, c.total]))))
    if (usuario) supabase.from('asistentes').select('jornada').eq('usuario', usuario.id).then(({ data }) => setMisJornadas((data ?? []).map((a: { jornada: string }) => a.jornada)))
    if (usuario) supabase.from('firmas').select('id').eq('propuesta', id).eq('usuario', usuario.id).maybeSingle().then(({ data }) => setYaFirme(!!data))
  }, [id, usuario, version])

  useEffect(() => { if (p) lugaresCercanos({ lat: p.lat, lng: p.lng }).then(setCercanos) }, [p?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!configurado) return <main className="pantalla"><AvisoConfig /></main>
  if (noExiste) return <main className="pantalla"><p>Esta propuesta no existe o aún no se publica.</p><Link className="boton" to="/participa">Volver</Link></main>
  if (!p) return <main className="pantalla">{aviso ? <p className="aviso">{aviso}</p> : <Cargando />}</main>

  const soyAutor = !!usuario && p.soy_autor
  const guia = guiaPara(p.categoria)
  const resumen = resumenEvidencia(registros, cercanos)
  const dias = p.estado === 'entregada' ? diasSinRespuesta(p.fecha_entrega, new Date()) : null
  const abierta = p.estado === 'abierta' || p.estado === 'entregada'

  async function agregarEvidencia(b: Blob) {
    setCamara(null)
    if (!usuario || !p) return
    const u = await obtenerUbicacion(12000)
    if (!u.ok) { setAviso(MENSAJE_UBICACION[u.motivo]); return }
    try {
      const foto_path = await subirFoto(usuario.id, 'bitacora', b)
      const { error } = await supabase.from('bitacora').insert({ propuesta: p.id, foto_path, ...redondear(u.coord) })
      if (error) throw error
      setAviso('Foto enviada. Aparece en la bitácora cuando el equipo la revise.')
    } catch { setAviso(SIN_CONEXION) }
  }

  if (camara === 'evidencia') return <main className="pantalla"><Camara onFoto={agregarEvidencia} onCerrar={() => setCamara(null)} texto="Foto de evidencia" /></main>
  if (camara === 'acuse') return <main className="pantalla"><Acuse p={p} onListo={() => { setCamara(null); recargar() }} onCerrar={() => setCamara(null)} /></main>

  return (
    <main className="pantalla">
      <Encabezado etiqueta={NOMBRE_CATEGORIA[p.categoria]} titulo={p.titulo} />
      <Link to="/participa" className="chip" style={{ marginBottom: 10 }}>← Todas las propuestas</Link>
      {p.foto_path && <img className="foto" src={urlFoto(p.foto_path)} alt="Foto de la propuesta" style={{ maxHeight: 240, marginTop: 8 }} />}

      <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
        <span className="chip activo">{ESTADO[p.estado]}</span>
        <p>{p.descripcion}</p>
        <div className="chico suave">📍 {[p.colonia, p.municipio].filter(Boolean).join(', ')}</div>
      </div>

      {dias !== null && (
        <div className="vidrio tarjeta" style={{ marginTop: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 800, color: 'var(--bugambilia)', lineHeight: 1 }}>{dias}</div>
          <div><b>días sin respuesta</b></div>
          <div className="chico suave">Entregada el {p.fecha_entrega} a {p.autoridad || 'la autoridad'}</div>
          <p className="chico">{CONSEJO_PASO[siguientePaso(dias)]}</p>
        </div>
      )}
      {p.respuesta && (
        <div className="vidrio tarjeta ok" style={{ marginTop: 12 }}>
          <div className="etiqueta">Respuesta de la autoridad</div>
          <p style={{ marginBottom: 0 }}>{p.respuesta}</p>
        </div>
      )}
      {aviso && <p className="aviso">{aviso}</p>}

      <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
        <div className="etiqueta">Evidencia</div>
        <p style={{ marginTop: 4 }}><b>{resumen}</b></p>
        {registros.length > 0 && (
          <div className="fila" style={{ overflowX: 'auto', gap: 8 }}>
            {registros.slice(0, 12).map((r) => (
              <figure key={r.id} style={{ margin: 0, flex: 'none' }}>
                <img src={urlFoto(r.foto_path)} alt="" style={{ width: 84, height: 84, objectFit: 'cover', borderRadius: 12 }} />
                <figcaption className="chico suave">{fechaCorta(r.creado)}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {usuario && p.estado !== 'pendiente' && <button className="boton secundario" style={{ marginTop: 10 }} onClick={() => setCamara('evidencia')}>📸 Agregar evidencia</button>}
      </div>

      <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
        <div className="etiqueta">Vecinos que respaldan</div>
        <div className="dato"><span className="v">{total}</span><span className="k">vecinos verificados de la zona</span></div>
        <p className="chico suave">Solo se muestra cuántos firmaron. Cada quien decide si su nombre va en el oficio.</p>
        {p.estado === 'pendiente' && <p className="chico">Las firmas se abren cuando el equipo revise la propuesta.</p>}
        {abierta && (yaFirme ? <p className="ok">✅ Ya firmaste esta propuesta.</p>
          : usuario ? <Firmar propuesta={p} onListo={() => { setYaFirme(true); recargar() }} />
          : <Link className="boton" to="/perfil">Entra para firmar</Link>)}
      </div>

      <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
        <div className="etiqueta">¿A quién le toca y qué se pide?</div>
        <p style={{ margin: '6px 0' }}><b>{guia.autoridad}</b></p>
        <div className="chico">Dónde: {guia.oficina}</div>
        <div className="chico" style={{ marginTop: 6 }}><b>Qué pedir:</b> {guia.que_pedir}</div>
        <div className="chico" style={{ marginTop: 6 }}><b>Qué llevar:</b></div>
        <ul className="chico" style={{ margin: '4px 0' }}>{guia.que_llevar.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="chico">💡 Primero acudan con el ayudante municipal de la colonia. Puede presentar el oficio a nombre de todos y así nadie se expone solo.</p>
        {guia.por_confirmar && <PorConfirmar />}
      </div>

      {soyAutor && abierta && <Autor p={p} total={total} resumen={resumen} onAcuse={() => setCamara('acuse')} />}

      <Jornadas p={p} jornadas={jornadas} conteo={conteoAsist} mias={misJornadas} soyAutor={soyAutor} onCambio={recargar} />
    </main>
  )
}

function Firmar({ propuesta, onListo }: { propuesta: Detalle; onListo: () => void }) {
  const { usuario } = useSesion()
  const [abierto, setAbierto] = useState(false)
  const [distancia, setDistancia] = useState<number | null>(null)
  const [nombre, setNombre] = useState('')
  const [png, setPng] = useState<string | null>(null)
  const [mostrar, setMostrar] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function empezar() {
    setAviso('Revisando que estés en la zona…')
    const u = await obtenerUbicacion(12000)
    if (!u.ok) { setAviso(MENSAJE_UBICACION[u.motivo]); return }
    const r = puedeFirmar(u.coord, propuesta)
    if (!r.ok) {
      setAviso(r.motivo === 'fuera_de_zona'
        ? `Estás a ${r.distancia} m del lugar. Para firmar tienes que estar a menos de ${RADIO_ZONA_M} m, así solo firman vecinos de la zona.`
        : MENSAJE_UBICACION.no_disponible)
      return
    }
    setDistancia(r.distancia ?? 0); setAviso(null); setAbierto(true)
  }

  async function firmar() {
    if (nombre.trim().length < 5) { setAviso('Escribe tu nombre completo.'); return }
    if (!png || !usuario || distancia === null) { setAviso('Falta tu firma.'); return }
    setEnviando(true)
    try {
      const blob = await (await fetch(png)).blob()
      const firma_path = await subirFoto(usuario.id, 'firmas', blob, 'image/png')
      const { error } = await supabase.from('firmas').insert({
        propuesta: propuesta.id, nombre_completo: nombre.trim(), firma_path, distancia_m: Math.round(distancia), mostrar_nombre: mostrar,
      })
      if (error) throw error
      onListo()
    } catch (e) {
      const m = String((e as { message?: string })?.message ?? '')
      setAviso(m.includes('duplicate') || m.includes('unique') ? 'Ya habías firmado esta propuesta.' : m.includes('row-level') ? 'Esta propuesta ya no recibe firmas.' : SIN_CONEXION)
      setEnviando(false)
    }
  }

  if (!abierto) return (<>{aviso && <p className="aviso">{aviso}</p>}<button className="boton" onClick={empezar}>✍️ Firmar</button></>)
  return (
    <div>
      <div className="etiqueta">Nombre completo</div>
      <input className="campo" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
      <p className="chico suave">No pedimos calle ni número.</p>
      <Firma onCambio={setPng} />
      <label className="fila chico" style={{ margin: '12px 0' }}>
        <input type="checkbox" checked={mostrar} onChange={(e) => setMostrar(e.target.checked)} />
        Mostrar mi nombre en el oficio (si no, solo cuento como número)
      </label>
      {aviso && <p className="aviso">{aviso}</p>}
      <button className="boton" disabled={enviando} onClick={firmar}>{enviando ? 'Firmando…' : 'Confirmar firma'}</button>
    </div>
  )
}

function Autor({ p, total, resumen, onAcuse }: { p: Detalle; total: number; resumen: string; onAcuse: () => void }) {
  const [contacto, setContacto] = useState('')
  const [nombreEntrega, setNombreEntrega] = useState('')
  const [reserva, setReserva] = useState(true)
  const [aviso, setAviso] = useState<string | null>(null)

  async function oficio() {
    if (!contacto.trim() || !nombreEntrega.trim()) { setAviso('Escribe quién entrega y un correo o teléfono de contacto (no tu domicilio).'); return }
    setAviso('Armando el oficio…')
    try {
    const { data } = await supabase.from('firmas').select('nombre_completo,firma_path').eq('propuesta', p.id).eq('mostrar_nombre', true)
    const firmas = await Promise.all((data ?? []).map(async (f) => ({ nombre: f.nombre_completo as string, firma_png: await aDataUrl(urlFoto(f.firma_path)) })))
    const blob = generarOficio(p, firmas, total, resumen, { reservaIdentidad: reserva, contacto: contacto.trim(), nombreEntrega: nombreEntrega.trim() })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'oficio-morelos-circular.pdf'; a.click()
    setAviso('Oficio descargado. Imprímelo con dos copias.')
    } catch { setAviso('No se pudo armar el oficio. Revisa tu conexión e intenta de nuevo.') }
  }

  return (
    <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
      <div className="etiqueta">Solo tú lo ves · eres quien propuso</div>
      <h3 style={{ margin: '6px 0' }}>Entregar el oficio</h3>
      <input className="campo" placeholder="Nombre de quien entrega (puede ser el ayudante)" value={nombreEntrega} onChange={(e) => setNombreEntrega(e.target.value)} />
      <input className="campo" style={{ marginTop: 8 }} placeholder="Correo o teléfono de contacto" value={contacto} onChange={(e) => setContacto(e.target.value)} />
      <label className="fila chico" style={{ margin: '10px 0' }}>
        <input type="checkbox" checked={reserva} onChange={(e) => setReserva(e.target.checked)} />
        Pedir reserva de identidad (LGEEPA art. 190)
      </label>
      <button className="boton" onClick={oficio}>📄 Generar oficio en PDF</button>
      {p.estado === 'abierta' && <button className="boton secundario" style={{ marginTop: 8 }} onClick={onAcuse}>📬 Ya lo entregué: subir acuse</button>}
      {aviso && <p className="aviso">{aviso}</p>}
    </div>
  )
}

function Acuse({ p, onListo, onCerrar }: { p: Detalle; onListo: () => void; onCerrar: () => void }) {
  const { usuario } = useSesion()
  const [foto, setFoto] = useState<Blob | null>(null)
  const [fecha, setFecha] = useState('')
  const [autoridad, setAutoridad] = useState(guiaPara(p.categoria).autoridad.split(';')[0])
  const [leyendo, setLeyendo] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  async function conFoto(b: Blob) {
    setFoto(b); setLeyendo(true)
    const f = await iaLeerFecha(b).catch(() => null)
    setLeyendo(false)
    if (f) setFecha(f); else setAviso('No pude leer la fecha del sello. Escríbela tú.')
  }
  async function guardar() {
    if (!foto || !usuario) return
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) { setAviso('Pon la fecha del sello.'); return }
    if (fecha > new Date().toISOString().slice(0, 10)) { setAviso('La fecha del sello no puede ser futura. Revísala.'); return }
    try {
      const acuse_path = await subirFoto(usuario.id, 'acuses', foto)
      const { error } = await supabase.from('propuestas').update({ estado: 'entregada', fecha_entrega: fecha, acuse_path, autoridad }).eq('id', p.id)
      if (error) throw error
      onListo()
    } catch { setAviso(SIN_CONEXION) }
  }

  if (!foto) return <Camara onFoto={conFoto} onCerrar={onCerrar} texto="Foto del acuse con sello" />
  return (
    <div className="vidrio tarjeta">
      <img className="foto" src={URL.createObjectURL(foto)} alt="Acuse" style={{ maxHeight: 260 }} />
      {leyendo ? <p className="suave">Leyendo la fecha del sello…</p> : (
        <>
          <div className="etiqueta" style={{ marginTop: 10 }}>Fecha del sello</div>
          <input className="campo" type="date" value={fecha} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setFecha(e.target.value)} />
          <div className="etiqueta" style={{ marginTop: 10 }}>¿A quién se entregó?</div>
          <input className="campo" value={autoridad} onChange={(e) => setAutoridad(e.target.value)} />
          {aviso && <p className="aviso">{aviso}</p>}
          <div className="fila" style={{ marginTop: 12 }}>
            <button className="boton secundario" onClick={onCerrar}>Cancelar</button>
            <button className="boton" onClick={guardar}>Empezar contador</button>
          </div>
        </>
      )}
    </div>
  )
}

function Jornadas({ p, jornadas, conteo, mias, soyAutor, onCambio }: { p: Detalle; jornadas: Jornada[]; conteo: Record<string, number>; mias: string[]; soyAutor: boolean; onCambio: () => void }) {
  const { usuario, perfil } = useSesion()
  const [nueva, setNueva] = useState(false)
  const [titulo, setTitulo] = useState('Jornada de limpieza')
  const [fecha, setFecha] = useState('')
  const [lugar, setLugar] = useState('')
  const puedeCrear = (soyAutor || perfil?.rol === 'equipo' || perfil?.rol === 'institucion') && p.estado !== 'pendiente'

  async function voy(j: Jornada, ya: boolean) {
    if (!usuario) return
    const { error } = ya ? await supabase.from('asistentes').delete().eq('jornada', j.id).eq('usuario', usuario.id)
      : await supabase.from('asistentes').insert({ jornada: j.id })
    if (error) alert(SIN_CONEXION); else onCambio()
  }
  async function crear() {
    if (!fecha) return
    const { error } = await supabase.from('jornadas').insert({ propuesta: p.id, titulo, fecha: new Date(fecha).toISOString(), lugar: lugar || null })
    if (error) { alert(SIN_CONEXION); return }
    setNueva(false); onCambio()
  }

  if (!jornadas.length && !puedeCrear) return null
  return (
    <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
      <div className="etiqueta">Plan de acción</div>
      <h3 style={{ margin: '6px 0' }}>Jornadas de limpieza</h3>
      {jornadas.map((j) => {
        const n = conteo[j.id] ?? 0
        const ya = mias.includes(j.id)
        return (
          <div className="lista-item" key={j.id}>
            <div style={{ flex: 1 }}>
              <b>{j.titulo}</b>
              <div className="chico suave">{new Date(j.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}{j.lugar ? ` · ${j.lugar}` : ''}</div>
              <div className="chico">🙋 {n} van</div>
            </div>
            {usuario && <button className={'chip' + (ya ? ' activo' : '')} onClick={() => voy(j, ya)}>{ya ? '✓ Voy' : 'Voy'}</button>}
          </div>
        )
      })}
      {puedeCrear && !nueva && <button className="boton secundario" style={{ marginTop: 8 }} onClick={() => setNueva(true)}>+ Organizar jornada</button>}
      {nueva && (
        <div style={{ marginTop: 8 }}>
          <input className="campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          <input className="campo" style={{ marginTop: 8 }} type="datetime-local" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <input className="campo" style={{ marginTop: 8 }} placeholder="Punto de reunión" value={lugar} onChange={(e) => setLugar(e.target.value)} />
          <button className="boton" style={{ marginTop: 8 }} onClick={crear}>Publicar jornada</button>
        </div>
      )}
    </div>
  )
}
