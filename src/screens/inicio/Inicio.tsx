import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BuguiVivo from '../../components/BuguiVivo'
import DaleDeComer from './DaleDeComer'
import { IcoCalendario, IcoCamara, IcoDerecha, IcoFoco, IcoParticipa, IcoQR, IcoRecicla, IcoReloj, IcoVigila } from '../../components/Iconos'
import Avatar from '../../components/Avatar'
import { usePreferencias } from '../../lib/preferencias'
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
  const { avatar } = usePreferencias()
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

  const kgMes = totales.kilos_mes.toFixed(1)
  const hora = hoy.getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'
  const R1 = 58, R2 = 42
  const C1 = 2 * Math.PI * R1, C2 = 2 * Math.PI * R2

  return (
    <main className="pantalla">
      <div className="fila" style={{ justifyContent: 'flex-end', marginBottom: 10 }}>
        <Link to="/perfil" className="avatar" aria-label="Mi perfil"><Avatar avatar={avatar} tam={44} /></Link>
      </div>

      <section className="saludo">
        <div className="saludo-texto">
          <div className="saludo-hola">{saludo}</div>
          <h1>¡Hola{nombre ? `, ${nombre}` : ''}!</h1>
          <div className="saludo-chips">
            <span>{kgMes} kg este mes</span>
            <span>{puntos} puntos</span>
            <span>{NOMBRE_ETAPA[etapa]}</span>
          </div>
        </div>
        <div className="saludo-bugui">
          <BuguiVivo etapa={etapa} animo={animo} hambre={hambre} pose="saludo" accesorios={perfil?.puesto ?? []} tam={118} />
        </div>
      </section>

      <nav className="acciones" aria-label="Acciones rápidas">
        <Link to="/aprende" className="accion"><span className="accion-ico t-lima" aria-hidden="true"><IcoCamara /></span>¿Dónde va?</Link>
        <Link to="/recicla" className="accion"><span className="accion-ico t-crema" aria-hidden="true"><IcoRecicla /></span>Llevar</Link>
        <Link to="/participa" state={{ p: 'reportar' }} className="accion"><span className="accion-ico t-rosa" aria-hidden="true"><IcoParticipa /></span>Reportar</Link>
        <Link to="/recicla" state={{ p: 'impacto' }} className="accion"><span className="accion-ico t-lavanda" aria-hidden="true"><IcoQR /></span>Mi QR</Link>
      </nav>

      <section className="vidrio tarjeta">
        <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 14px' }}>Hoy</h2>
        <div className="hoy">
          <svg className="anillo" width="140" height="140" viewBox="0 0 140 140" role="img"
            aria-label={`${Math.round(avance)} por ciento para la siguiente etapa de ${NOMBRE_MASCOTA}; ${activos.size} de 7 días activos esta semana`}>
            <circle cx="70" cy="70" r={R1} stroke="var(--rosa)" strokeWidth="14" />
            {avance > 0 && <circle cx="70" cy="70" r={R1} stroke="var(--bugambilia)" strokeWidth="14"
              strokeDasharray={`${(C1 * avance) / 100} ${C1}`} transform="rotate(-90 70 70)" />}
            <circle cx="70" cy="70" r={R2} stroke="var(--lima-suave)" strokeWidth="12" />
            {activos.size > 0 && <circle cx="70" cy="70" r={R2} stroke="var(--lima)" strokeWidth="12"
              strokeDasharray={`${(C2 * activos.size) / 7} ${C2}`} transform="rotate(-90 70 70)" />}
            <text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="700">{totales.kilos.toFixed(1)}</text>
            <text x="70" y="88" textAnchor="middle" fontSize="11" fontWeight="500" fill="var(--suave)">{sig ? `de ${sig} kg` : 'kg'}</text>
          </svg>
          <div className="hoy-datos">
            <div className="hoy-dato">
              <div className="k"><i style={{ background: 'var(--bugambilia)' }} />Para que {NOMBRE_MASCOTA} crezca</div>
              <div className="v">{Math.round(avance)}%<small>{sig ? `meta ${sig} kg` : 'etapa máxima'}</small></div>
            </div>
            <div className="hoy-dato">
              <div className="k"><i style={{ background: 'var(--lima)' }} />Días activos</div>
              <div className="v">{activos.size}<small>de 7 esta semana</small></div>
            </div>
          </div>
        </div>
        <div className="semana" aria-hidden="true">
          {DIAS.map((d, i) => <span key={d} className={(activos.has(i) ? 'si' : '') + (i === hoyIdx ? ' hoy' : '')}>{activos.has(i) ? '✓' : d.slice(0, 1)}</span>)}
        </div>
        <Link to="/recicla" state={{ p: 'impacto' }} className="enlace">Ver mi impacto</Link>
      </section>

      <section className="tarjeta-mascota">
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 19, fontWeight: 700 }}>La pancita de {NOMBRE_MASCOTA}</div>
          <div className="globo">{fraseMascota(animo, nombre)}</div>
          <div className="hambre">
            <span>{hambre < 40 ? 'Llenito' : hambre < 70 ? 'Bien' : 'Con hambre'}</span>
            <div className="barra"><i style={{ width: `${100 - hambre}%` }} /></div>
          </div>
          <button className="boton chico" style={{ marginTop: 12 }} onClick={() => setJugando((j) => !j)}>
            {jugando ? 'Cerrar' : 'Darle de comer'}
          </button>
        </div>
      </section>

      {jugando && (
        <DaleDeComer
          contexto={{ uaem: perfil?.es_uaem ?? false }}
          etapa={etapa}
          puesto={perfil?.puesto ?? []}
          onComio={() => { setComioAhora(true); recargar() }}
        />
      )}

      {!usuario && (
        <div className="vidrio tarjeta">
          <p style={{ marginTop: 0 }}>Crea tu cuenta para que {NOMBRE_MASCOTA} crezca contigo, juntes puntos y participes en tu colonia.</p>
          <Link to="/perfil" className="boton">Crear mi cuenta</Link>
        </div>
      )}

      <h3>Ahora</h3>
      <div className="fila-ahora lavanda">
        <span className="ico" aria-hidden="true"><IcoFoco /></span>
        <div style={{ flex: 1 }}><b>Consejo del día</b><div className="chico">{consejo}</div></div>
      </div>
      {jornadas.map((j) => (
        <div className="fila-ahora menta" key={j.id}>
          <span className="ico" aria-hidden="true"><IcoCalendario /></span>
          <div style={{ flex: 1 }}>
            <b>{j.titulo}</b>
            <div className="chico">{new Date(j.fecha).toLocaleString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{j.lugar ? ` · ${j.lugar}` : ''}</div>
          </div>
        </div>
      ))}
      {esperando.map((p) => (
        <Link to={`/participa/propuesta/${p.id}`} className="fila-ahora rosa" key={p.id}>
          <span className="ico" aria-hidden="true"><IcoReloj /></span>
          <div style={{ flex: 1 }}>
            <b>{p.titulo}</b>
            <div className="chico">{diasSinRespuesta(p.fecha_entrega, hoy) ?? 0} días sin respuesta{p.autoridad ? ` · ${p.autoridad}` : ''}</div>
          </div>
          <IcoDerecha />
        </Link>
      ))}
      <Link to="/vigila" className="fila-ahora crema">
        <span className="ico" aria-hidden="true"><IcoVigila /></span>
        <div style={{ flex: 1 }}><b>Tablero público</b><div className="chico">Mira los reportes y propuestas de todos</div></div>
        <IcoDerecha />
      </Link>
    </main>
  )
}
