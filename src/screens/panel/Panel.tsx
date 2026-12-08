import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { AvisoConfig, Cargando, Encabezado, fechaCorta } from '../../components/Comunes'
import { CATEGORIAS, type Categoria } from '../../logic/clasificar'

const ETIQUETA: Record<Categoria, string> = { organico: 'Orgánico', papel: 'Papel y cartón', valorizable: 'Vidrio, latas y plásticos 2/4', pet: 'PET', no_valorizable: 'No valorizable', especial: 'Especial (pilas, electrónicos)' }
import { esStaff, useSesion } from '../../lib/auth'
import { configurado, SIN_CONEXION, supabase, urlFoto } from '../../lib/supabase'

type Pestana = 'moderar' | 'entrega' | 'responder' | 'contenido'

export default function Panel() {
  const { perfil, cargando } = useSesion()
  const { perfil: pf } = useSesion()
  const [p, setP] = useState<Pestana>(pf?.rol === 'equipo' ? 'moderar' : 'responder')
  if (!configurado) return <main className="pantalla"><AvisoConfig /></main>
  if (cargando) return <main className="pantalla"><Cargando /></main>
  if (!esStaff(perfil)) return (
    <main className="pantalla"><p>Esta sección es solo para el equipo y las instituciones aliadas.</p><Link className="boton" to="/inicio">Volver</Link></main>
  )
  const equipo = perfil?.rol === 'equipo'
  // La institución solo registra respuestas: no ve quién reporta ni quién firma.
  const pestanas: [Pestana, string][] = equipo
    ? [['moderar', 'Moderar'], ['responder', 'Responder'], ['entrega', 'Entregas'], ['contenido', 'Contenido']]
    : [['responder', 'Responder']]
  return (
    <main className="pantalla">
      <Encabezado etiqueta="Panel" titulo={equipo ? 'Equipo' : 'Institución'} resaltado="Morelos Circular" />
      <div className="pestanas vidrio">{pestanas.map(([id, t]) => <button key={id} className={p === id ? 'activo' : ''} onClick={() => setP(id)}>{t}</button>)}</div>
      {p === 'moderar' && equipo && <Moderar />}
      {p === 'responder' && <Responder />}
      {p === 'entrega' && equipo && <Entrega />}
      {p === 'contenido' && equipo && <Contenido />}
    </main>
  )
}

type Rep = { id: string; foto_path: string; tipo_residuo: string | null; colonia: string | null; municipio: string | null; creado: string; estado: string; respuesta: string | null }
type Prop = { id: string; titulo: string; descripcion: string; foto_path: string | null; colonia: string | null; municipio: string | null; creado: string; estado: string; respuesta: string | null }

function Moderar() {
  const [reps, setReps] = useState<Rep[] | null>(null)
  const [props, setProps] = useState<Prop[] | null>(null)
  const [fotos, setFotos] = useState<{ id: string; foto_path: string; creado: string }[] | null>(null)
  const [v, setV] = useState(0)
  useEffect(() => {
    supabase.from('reportes').select('*').eq('estado', 'pendiente').order('creado').then(({ data }) => setReps((data ?? []) as Rep[]))
    supabase.from('propuestas').select('id,titulo,descripcion,foto_path,colonia,municipio,creado,estado,respuesta').eq('estado', 'pendiente').order('creado').then(({ data }) => setProps((data ?? []) as Prop[]))
    supabase.from('bitacora').select('id,foto_path,creado').eq('estado', 'pendiente').order('creado').then(({ data }) => setFotos(data ?? []))
  }, [v])
  const cambiar = async (tabla: 'reportes' | 'propuestas' | 'bitacora', id: string, estado: string) => {
    const { error } = await supabase.from(tabla).update({ estado }).eq('id', id)
    if (error) alert(error.message); else setV(v + 1)
  }
  return (
    <div>
      <p className="aviso">Rechaza fotos con caras, placas de autos o números de casa, y textos con groserías o acusaciones a personas.</p>
      <h3>Propuestas ({props?.length ?? '…'})</h3>
      {props?.map((x) => (
        <div className="vidrio tarjeta" key={x.id} style={{ marginBottom: 10 }}>
          {x.foto_path && <img className="foto" src={urlFoto(x.foto_path)} alt="" style={{ maxHeight: 200 }} />}
          <b>{x.titulo}</b><p className="chico">{x.descripcion}</p>
          <div className="chico suave">{[x.colonia, x.municipio].filter(Boolean).join(', ')} · {fechaCorta(x.creado)}</div>
          <div className="fila" style={{ marginTop: 8 }}>
            <button className="boton chico peligro" onClick={() => cambiar('propuestas', x.id, 'descartada')}>Rechazar</button>
            <button className="boton chico" onClick={() => cambiar('propuestas', x.id, 'abierta')}>Aprobar</button>
          </div>
        </div>
      ))}
      <h3>Fotos de evidencia ({fotos?.length ?? '…'})</h3>
      <div className="rejilla2">
        {fotos?.map((f) => (
          <div className="vidrio tarjeta" key={f.id} style={{ padding: 10 }}>
            <img className="foto" src={urlFoto(f.foto_path)} alt="" style={{ height: 120 }} />
            <div className="fila" style={{ marginTop: 6 }}>
              <button className="boton chico peligro" onClick={() => cambiar('bitacora', f.id, 'rechazado')}>✕</button>
              <button className="boton chico" onClick={() => cambiar('bitacora', f.id, 'publicado')}>Publicar</button>
            </div>
          </div>
        ))}
      </div>
      <h3>Reportes ({reps?.length ?? '…'})</h3>
      {reps?.map((x) => (
        <div className="vidrio tarjeta" key={x.id} style={{ marginBottom: 10 }}>
          <img className="foto" src={urlFoto(x.foto_path)} alt="" style={{ maxHeight: 200 }} />
          <b>{x.tipo_residuo || 'Reporte'}</b>
          <div className="chico suave">{[x.colonia, x.municipio].filter(Boolean).join(', ')} · {fechaCorta(x.creado)}</div>
          <div className="fila" style={{ marginTop: 8 }}>
            <button className="boton chico peligro" onClick={() => cambiar('reportes', x.id, 'rechazado')}>Rechazar</button>
            <button className="boton chico" onClick={() => cambiar('reportes', x.id, 'publicado')}>Publicar</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function Responder() {
  const [reps, setReps] = useState<Rep[]>([])
  const [props, setProps] = useState<Prop[]>([])
  const [v, setV] = useState(0)
  useEffect(() => {
    supabase.from('reportes_publicos').select('*').eq('estado', 'publicado').order('creado').then(({ data }) => setReps((data ?? []) as Rep[]))
    supabase.from('propuestas').select('id,titulo,descripcion,foto_path,colonia,municipio,creado,estado,respuesta').in('estado', ['abierta', 'entregada']).order('creado').then(({ data }) => setProps((data ?? []) as Prop[]))
  }, [v])
  return (
    <div>
      <p className="chico suave">Registra aquí lo que contestó la autoridad. Se publica tal cual en la app.</p>
      <h3>Propuestas</h3>
      {props.map((x) => <Respuesta key={x.id} titulo={x.titulo} tabla="propuestas" id={x.id} opciones={[['aprobada', 'Aprobada'], ['rechazada', 'Rechazada']]} onListo={() => setV(v + 1)} />)}
      <h3>Reportes publicados</h3>
      {reps.map((x) => <Respuesta key={x.id} titulo={`${x.tipo_residuo || 'Reporte'} · ${x.colonia || x.municipio || ''}`} tabla="reportes" id={x.id} opciones={[['atendido', 'Atendido']]} onListo={() => setV(v + 1)} />)}
    </div>
  )
}

function Respuesta({ titulo, tabla, id, opciones, onListo }: { titulo: string; tabla: 'reportes' | 'propuestas'; id: string; opciones: [string, string][]; onListo: () => void }) {
  const [texto, setTexto] = useState('')
  const guardar = async (estado: string) => {
    const { error } = await supabase.from(tabla).update({ estado, respuesta: texto.trim() || null }).eq('id', id)
    if (error) alert(error.message); else onListo()
  }
  return (
    <div className="vidrio tarjeta" style={{ marginBottom: 10 }}>
      <b>{titulo}</b>
      <textarea className="campo" rows={2} style={{ marginTop: 8 }} placeholder="Respuesta de la autoridad" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <div className="fila" style={{ marginTop: 8 }}>{opciones.map(([e, t]) => <button key={e} className="boton chico" onClick={() => guardar(e)}>{t}</button>)}</div>
    </div>
  )
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

function Entrega() {
  const { usuario } = useSesion()
  const [persona, setPersona] = useState<{ id: string; nombre: string } | null>(null)
  const [escaneando, setEscaneando] = useState(false)
  const [puntos, setPuntos] = useState<{ id: string; nombre: string }[]>([])
  const [punto, setPunto] = useState('')
  const [kilos, setKilos] = useState('')
  const [categoria, setCategoria] = useState('pet')
  const [aviso, setAviso] = useState<string | null>(null)
  const lector = useRef<Html5Qrcode | null>(null)

  useEffect(() => { supabase.from('puntos_acopio').select('id,nombre').then(({ data }) => setPuntos(data ?? [])) }, [])
  useEffect(() => () => { lector.current?.stop().catch(() => {}) }, [])

  async function identificar(texto: string) {
    const id = texto.match(UUID)?.[0]
    if (!id) { setAviso('Ese código no es de Morelos Circular.'); return }
    const { data } = await supabase.from('perfiles').select('id,nombre').eq('id', id).maybeSingle()
    if (!data) { setAviso('No encontramos a esa persona.'); return }
    setPersona({ id: data.id, nombre: data.nombre || 'Sin nombre' }); setAviso(null)
  }
  async function escanear() {
    setEscaneando(true); setAviso(null)
    await new Promise((r) => setTimeout(r, 50))
    try {
      const q = new Html5Qrcode('lector-qr'); lector.current = q
      await q.start({ facingMode: 'environment' }, { fps: 10, qrbox: 220 }, async (t) => {
        await q.stop().catch(() => {}); lector.current = null; setEscaneando(false); identificar(t)
      }, () => {})
    } catch { setEscaneando(false); setAviso('No se pudo abrir la cámara. Revisa el permiso.') }
  }
  async function registrar() {
    const k = Number(kilos)
    if (!persona || !usuario) return
    if (!(k > 0 && k <= 500)) { setAviso('Kilos entre 0.1 y 500.'); return }
    const { error } = await supabase.from('entregas').insert({ usuario: persona.id, punto: punto || null, kilos: k, categoria, registrado_por: usuario.id })
    if (error) { setAviso(error.message.includes('fetch') ? SIN_CONEXION : error.message); return }
    setAviso(`✅ ${k} kg registrados a ${persona.nombre} (+${Math.floor(k * 10)} puntos).`); setPersona(null); setKilos('')
  }

  return (
    <div className="vidrio tarjeta">
      {!persona && (
        <>
          <div id="lector-qr" style={{ width: '100%', borderRadius: 16, overflow: 'hidden', display: escaneando ? 'block' : 'none' }} />
          {!escaneando && <button className="boton" onClick={escanear}>📷 Escanear código de la persona</button>}
          {escaneando && <button className="boton secundario" style={{ marginTop: 8 }} onClick={() => { lector.current?.stop().catch(() => {}); setEscaneando(false) }}>Cancelar</button>}
        </>
      )}
      {persona && (
        <>
          <div className="etiqueta">Entrega de</div>
          <h3 style={{ margin: '4px 0 12px' }}>{persona.nombre}</h3>
          <select className="campo" value={punto} onChange={(e) => setPunto(e.target.value)}>
            <option value="">Punto de acopio (opcional)</option>
            {puntos.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </select>
          <div className="fila envolver" style={{ margin: '10px 0' }}>
            {CATEGORIAS.map((c) => <button key={c} className={'chip' + (categoria === c ? ' activo' : '')} onClick={() => setCategoria(c)}>{ETIQUETA[c]}</button>)}
          </div>
          <input className="campo" type="number" inputMode="decimal" step="0.1" placeholder="Kilos" value={kilos} onChange={(e) => setKilos(e.target.value)} />
          <div className="fila" style={{ marginTop: 10 }}>
            <button className="boton secundario" onClick={() => setPersona(null)}>Cancelar</button>
            <button className="boton" onClick={registrar}>Registrar</button>
          </div>
        </>
      )}
      {aviso && <p className="aviso">{aviso}</p>}
    </div>
  )
}

function Contenido() {
  const [puntos, setPuntos] = useState<{ id: string; nombre: string; tipo: string }[]>([])
  const [premios, setPremios] = useState<{ id: string; titulo: string; costo_puntos: number; vigente: boolean }[]>([])
  const [v, setV] = useState(0)
  const [np, setNp] = useState({ nombre: '', lat: '', lng: '', recibe: '', horario: '', tipo: 'fijo', fecha_inicio: '', fecha_fin: '', programa: '' })
  const [pr, setPr] = useState({ titulo: '', descripcion: '', costo_puntos: '', tipo: 'codigo', codigo: '', accesorio: '' })
  useEffect(() => {
    supabase.from('puntos_acopio').select('id,nombre,tipo').order('nombre').then(({ data }) => setPuntos(data ?? []))
    supabase.from('premios').select('id,titulo,costo_puntos,vigente').order('costo_puntos').then(({ data }) => setPremios(data ?? []))
  }, [v])
  const ok = (error: { message: string } | null) => { if (error) alert(error.message); else setV(v + 1) }

  async function agregarPunto() {
    const lat = Number(np.lat), lng = Number(np.lng)
    if (!np.nombre || !(lat > 17 && lat < 20) || !(lng > -100 && lng < -98)) { alert('Nombre y coordenadas de Morelos (lat 18.x, lng -99.x).'); return }
    ok((await supabase.from('puntos_acopio').insert({
      nombre: np.nombre, lat, lng, recibe: np.recibe.split(',').map((s) => s.trim()).filter(Boolean), horario: np.horario || null,
      tipo: np.tipo, fecha_inicio: np.fecha_inicio || null, fecha_fin: np.fecha_fin || null, programa: np.programa || null, por_confirmar: true,
    })).error)
  }
  async function agregarPremio() {
    if (!pr.titulo || !(Number(pr.costo_puntos) >= 0)) { alert('Título y costo.'); return }
    ok((await supabase.from('premios').insert({
      titulo: pr.titulo, descripcion: pr.descripcion || null, costo_puntos: Number(pr.costo_puntos), tipo: pr.tipo,
      codigo: pr.codigo || null, accesorio: pr.accesorio || null,
    })).error)
  }
  const campo = (o: Record<string, string>, set: (x: never) => void, k: string, ph: string, type = 'text') =>
    <input className="campo" style={{ marginTop: 6 }} type={type} placeholder={ph} value={o[k]} onChange={(e) => set({ ...o, [k]: e.target.value } as never)} />

  return (
    <div>
      <h3>Puntos de acopio</h3>
      <div className="vidrio tarjeta">
        {puntos.map((x) => (
          <div className="lista-item" key={x.id}>
            <div style={{ flex: 1 }}>{x.nombre} <span className="chip">{x.tipo}</span></div>
            <button className="chip" onClick={async () => confirm(`¿Borrar ${x.nombre}?`) && ok((await supabase.from('puntos_acopio').delete().eq('id', x.id)).error)}>Borrar</button>
          </div>
        ))}
        <div className="separador" />
        {campo(np, setNp, 'nombre', 'Nombre')}
        <div className="rejilla2">{campo(np, setNp, 'lat', 'Latitud 18.9', 'number')}{campo(np, setNp, 'lng', 'Longitud -99.2', 'number')}</div>
        {campo(np, setNp, 'recibe', 'Qué recibe (separado por comas)')}
        {campo(np, setNp, 'horario', 'Horario')}
        {campo(np, setNp, 'programa', 'Programa o institución')}
        <select className="campo" style={{ marginTop: 6 }} value={np.tipo} onChange={(e) => setNp({ ...np, tipo: e.target.value })}>
          <option value="fijo">Fijo</option><option value="evento">Evento (con fechas)</option><option value="tienda">Tienda</option>
        </select>
        {np.tipo === 'evento' && <div className="rejilla2">{campo(np, setNp, 'fecha_inicio', '', 'date')}{campo(np, setNp, 'fecha_fin', '', 'date')}</div>}
        <p className="chico suave">Tip: en Google Maps deja presionado el lugar y copia las coordenadas.</p>
        <button className="boton" onClick={agregarPunto}>Agregar punto</button>
      </div>

      <h3>Premios</h3>
      <div className="vidrio tarjeta">
        {premios.map((x) => (
          <div className="lista-item" key={x.id}>
            <div style={{ flex: 1, opacity: x.vigente ? 1 : 0.5 }}>{x.titulo} · {x.costo_puntos} pts</div>
            <button className="chip" onClick={async () => ok((await supabase.from('premios').update({ vigente: !x.vigente }).eq('id', x.id)).error)}>{x.vigente ? 'Pausar' : 'Activar'}</button>
          </div>
        ))}
        <div className="separador" />
        {campo(pr, setPr, 'titulo', 'Título, ej. 10% en tienda aliada')}
        {campo(pr, setPr, 'descripcion', 'Descripción')}
        {campo(pr, setPr, 'costo_puntos', 'Costo en puntos', 'number')}
        <select className="campo" style={{ marginTop: 6 }} value={pr.tipo} onChange={(e) => setPr({ ...pr, tipo: e.target.value })}>
          <option value="codigo">Código de descuento</option><option value="accesorio">Accesorio de Bugui</option><option value="constancia">Constancia</option><option value="rifa">Rifa</option>
        </select>
        {pr.tipo === 'codigo' && campo(pr, setPr, 'codigo', 'Código que verá quien canjee')}
        {pr.tipo === 'accesorio' && campo(pr, setPr, 'accesorio', 'gorro, lentes, bufanda o capa')}
        <button className="boton" style={{ marginTop: 8 }} onClick={agregarPremio}>Agregar premio</button>
      </div>
      <p className="chico suave">Las jornadas de limpieza se organizan desde cada propuesta en Participa.</p>
    </div>
  )
}
