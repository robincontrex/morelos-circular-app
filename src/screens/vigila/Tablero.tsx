import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ESTILO_MAPA, maplibregl } from '../../lib/mapa'
import { AvisoConfig, Cargando, Encabezado } from '../../components/Comunes'
import { configurado, SIN_CONEXION, supabase } from '../../lib/supabase'
import { CENTRO_CUERNAVACA } from '../../logic/geo'
import { ordenarEsperando } from '../../logic/peticion'

type FilaMunicipio = { municipio: string; reportes: number; atendidos: number; propuestas_abiertas: number; max_dias_sin_respuesta: number | null }
type Esperando = { id: string; titulo: string; colonia: string | null; municipio: string | null; fecha_entrega: string | null; autoridad: string | null }
type PuntoReporte = { id: string; lat: number; lng: number; tipo_residuo: string | null; estado: string; colonia: string | null }

export default function Tablero() {
  const [filas, setFilas] = useState<FilaMunicipio[] | null>(null)
  const [kilos, setKilos] = useState<{ kilos: number; personas: number }>({ kilos: 0, personas: 0 })
  const [esperando, setEsperando] = useState<Esperando[]>([])
  const [reportes, setReportes] = useState<PuntoReporte[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!configurado) return
    supabase.from('tablero').select('*').then(({ data, error }) => { if (error) setError(SIN_CONEXION); else setFilas((data ?? []) as FilaMunicipio[]) })
    supabase.from('kilos_totales').select('*').maybeSingle().then(({ data }) => data && setKilos(data))
    supabase.from('propuestas').select('id,titulo,colonia,municipio,fecha_entrega,autoridad').eq('estado', 'entregada')
      .then(({ data }) => setEsperando((data ?? []) as Esperando[]))
    supabase.from('reportes_publicos').select('id,lat,lng,tipo_residuo,estado,colonia').order('creado', { ascending: false }).limit(300)
      .then(({ data }) => setReportes((data ?? []) as PuntoReporte[]))
  }, [])

  const t = (filas ?? []).reduce((s, f) => ({ reportes: s.reportes + f.reportes, atendidos: s.atendidos + f.atendidos, abiertas: s.abiertas + f.propuestas_abiertas }), { reportes: 0, atendidos: 0, abiertas: 0 })
  const ordenadas = ordenarEsperando(esperando, new Date())

  return (
    <main className="pantalla">
      <Encabezado etiqueta="Vigila" titulo="¿Sí se" resaltado="atiende?" />
      <p className="suave chico" style={{ marginTop: 0 }}>Tablero público: lo que la ciudadanía reporta y lo que la autoridad responde. Sin nombres de nadie.</p>
      {!configurado && <AvisoConfig />}
      {error && <p className="aviso">{error}</p>}
      {configurado && !filas && !error && <Cargando />}

      <div className="rejilla2">
        <div className="vidrio tarjeta dato"><span className="v">{kilos.kilos.toFixed(0)} kg</span><span className="k">reciclados por {kilos.personas} personas</span></div>
        <div className="vidrio tarjeta dato"><span className="v">{t.reportes}</span><span className="k">reportes publicados</span></div>
        <div className="vidrio tarjeta dato"><span className="v">{t.atendidos}</span><span className="k">atendidos{t.reportes ? ` (${Math.round((t.atendidos / t.reportes) * 100)}%)` : ''}</span></div>
        <div className="vidrio tarjeta dato"><span className="v">{t.abiertas}</span><span className="k">solicitudes abiertas</span></div>
      </div>

      <h3>Solicitudes esperando respuesta</h3>
      {ordenadas.length === 0 && <p className="suave chico">Ninguna por ahora.</p>}
      {ordenadas.map((p) => (
        <Link key={p.id} to={`/participa/propuesta/${p.id}`} className="vidrio tarjeta lista-item" style={{ marginBottom: 8, textDecoration: 'none', color: 'inherit' }}>
          <div style={{ textAlign: 'center', minWidth: 64 }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--bugambilia)', lineHeight: 1 }}>{p.dias ?? '–'}</div>
            <div className="chico suave">días</div>
          </div>
          <div style={{ flex: 1 }}>
            <b>{p.titulo}</b>
            <div className="chico suave">{[p.colonia, p.municipio].filter(Boolean).join(', ')}{p.autoridad ? ` · ${p.autoridad}` : ''}</div>
          </div>
        </Link>
      ))}

      <h3>Por municipio</h3>
      <div className="vidrio tarjeta" style={{ overflowX: 'auto' }}>
        <div className="tabla-caja"><table className="tabla">
          <thead><tr><th>Municipio</th><th>Reportes</th><th>Atendidos</th><th>Abiertas</th><th>Días máx.</th></tr></thead>
          <tbody>
            {[...(filas ?? [])].sort((a, b) => b.reportes - a.reportes).map((f) => (
              <tr key={f.municipio}><td>{f.municipio}</td><td>{f.reportes}</td><td>{f.atendidos}</td><td>{f.propuestas_abiertas}</td><td>{f.max_dias_sin_respuesta ?? '–'}</td></tr>
            ))}
            {filas?.length === 0 && <tr><td colSpan={5} className="suave">Aún sin datos.</td></tr>}
          </tbody>
        </table></div>
      </div>

      <h3>Mapa de reportes</h3>
      <MapaReportes reportes={reportes} />
      <p className="chico suave">Ubicaciones redondeadas a unos 100 m. Verde: atendido. Rosa: esperando.</p>
    </main>
  )
}

function MapaReportes({ reportes }: { reportes: PuntoReporte[] }) {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<maplibregl.Map | null>(null)
  useEffect(() => {
    if (!caja.current) return
    try {
      const m = new maplibregl.Map({ container: caja.current, style: ESTILO_MAPA, center: [CENTRO_CUERNAVACA.lng, CENTRO_CUERNAVACA.lat], zoom: 11.5, pitch: 40, attributionControl: { compact: true } })
      mapa.current = m
      return () => { m.remove(); mapa.current = null }
    } catch { return }
  }, [])
  useEffect(() => {
    const m = mapa.current
    if (!m) return
    const mk = reportes.map((r) => {
      const el = document.createElement('div')
      el.className = 'marcador' + (r.estado === 'atendido' ? '' : ' evento')
      el.style.width = el.style.height = '16px'
      return new maplibregl.Marker({ element: el }).setLngLat([r.lng, r.lat])
        .setPopup(new maplibregl.Popup({ offset: 10 }).setText(`${r.tipo_residuo || 'Reporte'} · ${r.colonia || ''} · ${r.estado === 'atendido' ? 'Atendido' : 'Esperando'}`)).addTo(m)
    })
    return () => mk.forEach((x) => x.remove())
  }, [reportes])
  return <div className="mapa-caja vidrio" ref={caja} style={{ height: 260 }} />
}
