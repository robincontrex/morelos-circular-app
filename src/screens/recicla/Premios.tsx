import { IcoRegalo } from '../../components/Iconos'
import { useEffect, useState } from 'react'
import { AvisoConfig, Cargando, RequiereCuenta } from '../../components/Comunes'
import { useSesion } from '../../lib/auth'
import { useTotales } from '../../lib/datos'
import { configurado, SIN_CONEXION, supabase } from '../../lib/supabase'

type Premio = { id: string; titulo: string; descripcion: string | null; costo_puntos: number; tipo: string; accesorio: string | null }
type Canje = { titulo: string; codigo: string | null; tipo: string }


export default function Premios() {
  const { recargarPerfil } = useSesion()
  const { puntos, recargar } = useTotales()
  const [premios, setPremios] = useState<Premio[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [canje, setCanje] = useState<Canje | null>(null)
  const [ocupado, setOcupado] = useState<string | null>(null)
  const [mios, setMios] = useState<{ id: string; titulo: string; tipo: string; codigo: string | null; creado: string }[]>([])
  const [v, setV] = useState(0)

  useEffect(() => {
    if (!configurado) return
    supabase.from('premios_lista').select('*').order('costo_puntos').then(({ data, error }) => {
      if (error) setError(SIN_CONEXION); else setPremios((data ?? []) as Premio[])
    })
    supabase.from('mis_canjes').select('*').order('creado', { ascending: false }).then(({ data }) => setMios(data ?? []))
  }, [v])

  async function canjear(p: Premio) {
    if (!confirm(`¿Cambiar ${p.costo_puntos} puntos por "${p.titulo}"?`)) return
    setOcupado(p.id); setError(null)
    const { data, error } = await supabase.rpc('canjear', { p_premio: p.id })
    setOcupado(null)
    if (error) { setError(error.message.includes('fetch') ? SIN_CONEXION : error.message); return }
    setCanje(data as Canje); recargar(); recargarPerfil(); setV((x) => x + 1)
  }

  if (!configurado) return <AvisoConfig />
  return (
    <RequiereCuenta motivo="canjear premios">
      <div className="vidrio tarjeta dato"><span className="v">{puntos}</span><span className="k">puntos disponibles</span></div>
      {canje && (
        <div className="vidrio tarjeta ok" style={{ marginTop: 12 }}>
          <b>¡Listo! {canje.titulo}</b>
          {canje.codigo && <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 2, margin: '8px 0' }}>{canje.codigo}</div>}
          {canje.tipo === 'accesorio' && <div className="chico">Bugui ya lo trae puesto. Míralo en Inicio.</div>}
          {canje.tipo === 'constancia' && <div className="chico">El equipo te contactará por correo para entregarte tu constancia.</div>}
        </div>
      )}
      {error && <p className="aviso">{error}</p>}
      {!premios && !error && <Cargando />}
      {premios?.length === 0 && <p className="suave">Aún no hay premios. Pronto habrá más.</p>}
      <div style={{ marginTop: 12 }}>
        {premios?.map((p) => (
          <div className="vidrio tarjeta lista-item" key={p.id} style={{ marginBottom: 10 }}>
            <div className="accion-ico t-rosa" aria-hidden="true" style={{ width: 52, height: 52 }}><IcoRegalo /></div>
            <div style={{ flex: 1 }}>
              <b>{p.titulo}</b>
              {p.descripcion && <div className="chico suave">{p.descripcion}</div>}
              <div className="chico">{p.costo_puntos} puntos</div>
            </div>
            <button className="boton chico" disabled={puntos < p.costo_puntos || ocupado === p.id} onClick={() => canjear(p)}>
              {ocupado === p.id ? '…' : puntos < p.costo_puntos ? `Faltan ${p.costo_puntos - puntos}` : 'Canjear'}
            </button>
          </div>
        ))}
      </div>
      {mios.length > 0 && (
        <>
          <h3>Mis canjes</h3>
          <div className="vidrio tarjeta">
            {mios.map((m) => (
              <div className="lista-item" key={m.id}>
                <div style={{ flex: 1 }}>
                  <b>{m.titulo}</b>
                  <div className="chico suave">{new Date(m.creado).toLocaleDateString('es-MX')}</div>
                </div>
                {m.codigo && <span className="chip activo" style={{ letterSpacing: 1 }}>{m.codigo}</span>}
              </div>
            ))}
          </div>
        </>
      )}
    </RequiereCuenta>
  )
}
