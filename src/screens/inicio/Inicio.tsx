import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Mascota from '../../components/Mascota'
import { useSesion } from '../../lib/auth'
import { useTotales } from '../../lib/datos'
import { configurado, supabase } from '../../lib/supabase'
import { animoMascota, CONSEJOS, diasDesde, etapaMascota, fraseMascota, NOMBRE_ETAPA, NOMBRE_MASCOTA } from '../../logic/mascota'
import { diasSinRespuesta } from '../../logic/peticion'

type Jornada = { id: string; titulo: string; fecha: string; lugar: string | null }
type Espera = { id: string; titulo: string; fecha_entrega: string; autoridad: string | null }

function saludo(h: number) {
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const PORCENTAJE = { feliz: 92, normal: 64, triste: 28 }

export default function Inicio() {
  const { usuario, perfil } = useSesion()
  const { totales } = useTotales()
  const [jornadas, setJornadas] = useState<Jornada[]>([])
  const [esperando, setEsperando] = useState<Espera[]>([])
  const hoy = new Date()
  const animo = usuario ? animoMascota(diasDesde(totales.ultima_actividad, hoy)) : 'feliz'
  const etapa = etapaMascota(totales.kilos)
  const consejo = CONSEJOS[hoy.getDate() % CONSEJOS.length]

  useEffect(() => {
    if (!configurado) return
    supabase.from('jornadas').select('id,titulo,fecha,lugar').gte('fecha', new Date().toISOString()).order('fecha').limit(3)
      .then(({ data }) => setJornadas((data as Jornada[]) ?? []))
    supabase.from('propuestas').select('id,titulo,fecha_entrega,autoridad').eq('estado', 'entregada').order('fecha_entrega').limit(3)
      .then(({ data }) => setEsperando((data as Espera[]) ?? []))
  }, [])

  return (
    <main className="pantalla">
      <header className="encabezado">
        <div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{saludo(hoy.getHours())}{perfil?.nombre ? `, ${perfil.nombre}` : ''}</div>
          <div className="suave chico">{hoy.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <div className="fila">
          <span className="chip" title="Kilos reciclados">♻️ {totales.kilos.toFixed(1)} kg</span>
          <Link to="/perfil" className="avatar" aria-label="Mi perfil">{usuario ? (perfil?.nombre ?? 'U').slice(0, 1).toUpperCase() : '👤'}</Link>
        </div>
      </header>

      <section className="vidrio tarjeta-mascota">
        <div className="fila" style={{ justifyContent: 'space-between' }}>
          <b style={{ fontSize: 18 }}>{NOMBRE_MASCOTA}</b>
          <span className="chip">{NOMBRE_ETAPA[etapa]}</span>
        </div>
        <div className="globo">{fraseMascota(animo, perfil?.nombre)}</div>
        <span className="chispa" style={{ left: 24, top: 120 }}>✦</span>
        <span className="chispa" style={{ right: 30, top: 150 }}>✧</span>
        <div style={{ display: 'grid', placeItems: 'center', padding: '8px 0 4px' }}>
          <Mascota etapa={etapa} animo={animo} pose="saludo" accesorios={perfil?.accesorios ?? []} tam={190} />
        </div>
        <div className="rejilla2">
          <div className="dato"><div className="k">💚 Ánimo</div><div className="v">{PORCENTAJE[animo]}%</div></div>
          <div className="dato"><div className="k">♻️ Kilos este mes</div><div className="v">{totales.kilos_mes.toFixed(1)}</div></div>
        </div>
      </section>

      <Link to="/aprende" className="boton" style={{ background: '#0B140E', color: '#fff', border: '1px solid var(--linea)', marginBottom: 6 }}>
        📸 ¿Dónde va esto?
      </Link>
      <p className="suave chico" style={{ textAlign: 'center', marginTop: 0 }}>Tómale foto y te digo en qué bote va</p>

      {!usuario && (
        <div className="vidrio tarjeta">
          <p style={{ marginTop: 0 }}>Crea tu cuenta para que {NOMBRE_MASCOTA} crezca contigo, juntar puntos y participar en tu colonia.</p>
          <Link to="/perfil" className="boton">Crear mi cuenta</Link>
        </div>
      )}

      <section className="vidrio tarjeta">
        <div className="fila" style={{ justifyContent: 'space-between' }}>
          <b>Lo de hoy</b>
          <Link to="/participa" className="chico">Ver todo →</Link>
        </div>
        <div className="lista-item">
          <span style={{ fontSize: 24 }}>💡</span>
          <span className="chico">{consejo}</span>
        </div>
        {jornadas.map((j) => (
          <div className="lista-item" key={j.id}>
            <span style={{ fontSize: 24 }}>🧹</span>
            <div>
              <div className="chico"><b>{j.titulo}</b></div>
              <div className="suave chico">{new Date(j.fecha).toLocaleString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {j.lugar}</div>
            </div>
          </div>
        ))}
        {esperando.map((p) => (
          <Link to={`/participa/propuesta/${p.id}`} className="lista-item" key={p.id} style={{ color: 'inherit', textDecoration: 'none' }}>
            <span style={{ fontSize: 24 }}>⏳</span>
            <div>
              <div className="chico"><b>{p.titulo}</b></div>
              <div className="suave chico">{diasSinRespuesta(p.fecha_entrega, hoy) ?? 0} días sin respuesta · {p.autoridad}</div>
            </div>
          </Link>
        ))}
      </section>

      <p className="suave chico" style={{ textAlign: 'center' }}>Separa hoy, <b style={{ color: 'var(--acento)' }}>transforma Morelos</b></p>
    </main>
  )
}
