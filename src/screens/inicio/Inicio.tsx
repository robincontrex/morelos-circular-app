import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Mascota from '../../components/Mascota'
import DaleDeComer from './DaleDeComer'
import { IcoCamara, IcoDerecha, IcoFlecha } from '../../components/Iconos'
import { useSesion } from '../../lib/auth'
import { useTotales } from '../../lib/datos'
import { configurado, supabase } from '../../lib/supabase'
import { animoDeHambre, hambreDesde, CONSEJOS, etapaMascota, fraseMascota, NOMBRE_ETAPA, NOMBRE_MASCOTA, siguienteUmbral } from '../../logic/mascota'
import { diasSinRespuesta } from '../../logic/peticion'

type Jornada = { id: string; titulo: string; fecha: string; lugar: string | null }
type Espera = { id: string; titulo: string; fecha_entrega: string; autoridad: string | null }

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function inicioSemana(h: Date) {
  const d = new Date(h); d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

export default function Inicio() {
  const { usuario, perfil } = useSesion()
  const { totales, puntos, recargar } = useTotales()
  const [jugando, setJugando] = useState(false)
  const [comioAhora, setComioAhora] = useState(false)
  const [jornadas, setJornadas] = useState<Jornada[]>([])
  const [esperando, setEsperando] = useState<Espera[]>([])
  const [activos, setActivos] = useState<Set<number>>(new Set())
  const hoy = new Date()
  const hambre = comioAhora ? 0 : usuario ? hambreDesde(totales.ultima_actividad, hoy) : 50
  const animo = animoDeHambre(hambre)
  const etapa = etapaMascota(totales.kilos)
  const sig = siguienteUmbral(totales.kilos)
  const avance = sig ? Math.min(100, (totales.kilos / sig) * 100) : 100
  const consejo = CONSEJOS[hoy.getDate() % CONSEJOS.length]
  const nombre = perfil?.nombre?.split(' ')[0]

  useEffect(() => {
    if (!configurado) return
    supabase.from('jornadas').select('id,titulo,fecha,lugar').gte('fecha', new Date().toISOString()).order('fecha').limit(3)
      .then(({ data }) => setJornadas((data as Jornada[]) ?? []))
    supabase.from('propuestas').select('id,titulo,fecha_entrega,autoridad').eq('estado', 'entregada').order('fecha_entrega').limit(3)
      .then(({ data }) => setEsperando((data as Espera[]) ?? []))
  }, [])

  // Días de esta semana en que hiciste algo: entregar, reportar o firmar
  useEffect(() => {
    if (!configurado || !usuario) return
    const desde = inicioSemana(new Date()).toISOString()
    Promise.all(['entregas', 'reportes', 'firmas'].map((t) => supabase.from(t).select('creado').eq('usuario', usuario.id).gte('creado', desde)))
      .then((rs) => setActivos(new Set(rs.flatMap((r) => r.data ?? []).map((x: { creado: string }) => (new Date(x.creado).getDay() + 6) % 7))))
  }, [usuario])

  const hoyIdx = (hoy.getDay() + 6) % 7

  return (
    <main className="pantalla">
      <header className="encabezado" style={{ alignItems: 'center' }}>
        <Link to="/perfil" className="avatar" aria-label="Mi perfil">{usuario ? (nombre ?? 'U').slice(0, 1).toUpperCase() : '🙂'}</Link>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600 }}>Hola{nombre ? `, ${nombre}` : ''}</div>
          <div className="barra" style={{ marginTop: 6, maxWidth: 170 }}><i style={{ width: `${avance}%` }} /></div>
        </div>
        <Link to="/aprende" className="circulo" aria-label="¿Dónde va esto?"><IcoCamara /></Link>
      </header>

      <h1 className="titulo" style={{ fontSize: 32, marginBottom: 18 }}>Tu progreso<br />de hoy</h1>

      <section className="vidrio oscura tarjeta">
        <div className="fila" style={{ justifyContent: 'space-between' }}>
          <b style={{ fontSize: 17, fontWeight: 600 }}>Esta semana</b>
          <span className="chip" style={{ background: 'var(--lima)', color: 'var(--negro)' }}>{activos.size}/7 días</span>
        </div>
        <div className="semana">
          {DIAS.map((d, i) => <span key={d} className={(activos.has(i) ? 'si' : '') + (i === hoyIdx ? ' hoy' : '')}>{activos.has(i) ? '✓' : d}</span>)}
        </div>
      </section>

      <section className="tarjeta-mascota">
        <div style={{ flex: 1 }}>
          <div className="etiqueta" style={{ color: '#2c3a10' }}>{NOMBRE_ETAPA[etapa]}</div>
          <div style={{ fontSize: 22, fontWeight: 600 }}>{NOMBRE_MASCOTA}</div>
          <div className="globo">{fraseMascota(animo, nombre)}</div>
          <div className="hambre">
            <span>{hambre < 40 ? 'Llenito' : hambre < 70 ? 'Bien' : 'Con hambre'}</span>
            <div className="barra"><i style={{ width: `${100 - hambre}%` }} /></div>
          </div>
          <button className="boton chico" style={{ marginTop: 10 }} onClick={() => setJugando((j) => !j)}>
            {jugando ? 'Cerrar' : 'Darle de comer'}
          </button>
        </div>
        <Mascota etapa={etapa} animo={animo} hambre={hambre} pose="saludo" accesorios={perfil?.puesto ?? []} tam={130} />
      </section>

      {jugando && (
        <DaleDeComer
          contexto={{ uaem: perfil?.es_uaem ?? false }}
          etapa={etapa}
          puesto={perfil?.puesto ?? []}
          onComio={() => { setComioAhora(true); recargar() }}
        />
      )}

      <div className="rejilla2" style={{ marginBottom: 12 }}>
        <div className="dato"><span className="v">{totales.kilos_mes.toFixed(1)}</span><span className="k">kg este mes</span></div>
        <div className="dato"><span className="v">{100 - hambre}%</span><span className="k">pancita llena de {NOMBRE_MASCOTA}</span></div>
        <div className="dato"><span className="v">{puntos}</span><span className="k">puntos</span></div>
        <Link to="/vigila" className="dato" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <span className="k">Tablero público</span>
          <span className="circulo negro" style={{ alignSelf: 'flex-end' }}><IcoFlecha /></span>
        </Link>
      </div>

      <Link to="/aprende" className="vidrio menta tarjeta fila" style={{ textDecoration: 'none' }}>
        <span className="circulo"><IcoCamara /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600 }}>¿Dónde va esto?</div>
          <div className="chico suave">Tómale foto y te digo en qué bote va</div>
        </div>
        <span className="circulo"><IcoDerecha /></span>
      </Link>

      {!usuario && (
        <div className="vidrio tarjeta">
          <p style={{ marginTop: 0 }}>Crea tu cuenta para que {NOMBRE_MASCOTA} crezca contigo, juntes puntos y participes en tu colonia.</p>
          <Link to="/perfil" className="boton">Crear mi cuenta</Link>
        </div>
      )}

      <h3>Lo de hoy</h3>
      <div className="vidrio lavanda tarjeta">
        <div className="etiqueta" style={{ color: '#4b3f63' }}>Consejo</div>
        <div style={{ marginTop: 4 }}>{consejo}</div>
      </div>
      {jornadas.map((j) => (
        <div className="vidrio tarjeta lista-item" key={j.id}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{j.titulo}</div>
            <div className="suave chico">{new Date(j.fecha).toLocaleString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{j.lugar ? ` · ${j.lugar}` : ''}</div>
          </div>
        </div>
      ))}
      {esperando.map((p) => (
        <Link to={`/participa/propuesta/${p.id}`} className="vidrio tarjeta lista-item" key={p.id} style={{ textDecoration: 'none' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{p.titulo}</div>
            <div className="suave chico">{diasSinRespuesta(p.fecha_entrega, hoy) ?? 0} días sin respuesta{p.autoridad ? ` · ${p.autoridad}` : ''}</div>
          </div>
          <span className="circulo" style={{ background: 'var(--bg)' }}><IcoDerecha /></span>
        </Link>
      ))}
    </main>
  )
}
