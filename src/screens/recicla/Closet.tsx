import { useEffect, useState } from 'react'
import Mascota, { type AccionBugui } from '../../components/Mascota'
import { useSesion } from '../../lib/auth'
import { configurado, SIN_CONEXION, supabase } from '../../lib/supabase'
import { alternarPuesto, type Etapa } from '../../logic/mascota'

type Prenda = { accesorio: string; titulo: string; costo_puntos: number }

/** Clóset de Bugui: poner y quitar la ropa que ya tienes. */
export default function Closet({ etapa, hambre, onPremios }: { etapa: Etapa; hambre: number; onPremios: () => void }) {
  const { usuario, perfil, recargarPerfil } = useSesion()
  const [prendas, setPrendas] = useState<Prenda[]>([])
  const [accion, setAccion] = useState<AccionBugui>('nada')
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [puesto, setPuesto] = useState<string[]>(perfil?.puesto ?? [])

  useEffect(() => setPuesto(perfil?.puesto ?? []), [perfil?.puesto])
  useEffect(() => {
    if (!configurado) return
    supabase.from('premios_lista').select('accesorio, titulo, costo_puntos').eq('tipo', 'accesorio').order('costo_puntos')
      .then(({ data }) => setPrendas(((data ?? []) as Prenda[]).filter((p) => p.accesorio)))
  }, [])

  const tiene = new Set(perfil?.accesorios ?? [])

  async function alternar(a: string) {
    if (!usuario || ocupado) return
    const nuevo = alternarPuesto(puesto, a)
    setPuesto(nuevo); setOcupado(true); setError(null)
    if (nuevo.includes(a)) setAccion('salta')
    const { error } = await supabase.from('perfiles').update({ puesto: nuevo }).eq('id', usuario.id)
    setOcupado(false)
    if (error) { setError(SIN_CONEXION); setPuesto(perfil?.puesto ?? []); return }
    recargarPerfil()
  }

  return (
    <div className="vidrio tarjeta closet">
      <h3 style={{ marginTop: 0 }}>Clóset de Bugui</h3>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Mascota etapa={etapa} hambre={hambre} accesorios={puesto} tam={170} accion={accion} onAccionTermina={() => setAccion('nada')} />
      </div>
      {prendas.length === 0 ? (
        <p className="chico suave">Canjea puntos en Premios para conseguir ropa para Bugui.</p>
      ) : (
        <div className="closet-prendas">
          {prendas.map((p) =>
            tiene.has(p.accesorio) ? (
              <button key={p.accesorio} className={puesto.includes(p.accesorio) ? 'prenda puesta' : 'prenda'} onClick={() => alternar(p.accesorio)} disabled={ocupado}>
                {p.titulo}
                <span className="chico">{puesto.includes(p.accesorio) ? 'Quitar' : 'Poner'}</span>
              </button>
            ) : (
              <button key={p.accesorio} className="prenda bloqueada" onClick={onPremios}>
                🔒 {p.titulo}
                <span className="chico">{p.costo_puntos} puntos</span>
              </button>
            ),
          )}
        </div>
      )}
      {error && <p className="aviso">{error}</p>}
    </div>
  )
}
