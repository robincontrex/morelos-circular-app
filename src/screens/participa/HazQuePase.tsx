import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AvisoConfig, Cargando } from '../../components/Comunes'
import { NOMBRE_CATEGORIA, type CategoriaPropuesta } from '../../data/guias'
import { configurado, SIN_CONEXION, supabase, urlFoto } from '../../lib/supabase'
import { diasSinRespuesta } from '../../logic/peticion'

export type FilaPropuesta = {
  id: string; titulo: string; categoria: CategoriaPropuesta; estado: string; colonia: string | null; municipio: string | null
  foto_path: string | null; fecha_entrega: string | null; autor: string
}

export const ESTADO: Record<string, string> = {
  pendiente: 'En revisión por el equipo', abierta: 'Juntando firmas', entregada: 'Entregada, esperando respuesta',
  aprobada: 'Aprobada', rechazada: 'Rechazada', descartada: 'Descartada',
}

export default function HazQuePase() {
  const [lista, setLista] = useState<FilaPropuesta[] | null>(null)
  const [conteo, setConteo] = useState<Record<string, number>>({})
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!configurado) return
    supabase.from('propuestas').select('id,titulo,categoria,estado,colonia,municipio,foto_path,fecha_entrega,autor')
      .neq('estado', 'descartada').order('creado', { ascending: false }).limit(50)
      .then(({ data, error }) => { if (error) setError(SIN_CONEXION); else setLista((data ?? []) as FilaPropuesta[]) })
    supabase.from('conteo_firmas').select('*').then(({ data }) =>
      setConteo(Object.fromEntries((data ?? []).map((c: { propuesta: string; total: number }) => [c.propuesta, c.total]))))
  }, [])

  return (
    <div>
      <div className="vidrio tarjeta">
        <h3 style={{ marginTop: 0 }}>Haz que pase</h3>
        <p className="chico suave">Propón algo para tu colonia, junta evidencia y firmas de vecinos verificados, y la app arma el oficio para entregarlo. Después cuenta los días hasta que respondan.</p>
        <Link className="boton" to="/participa/nueva">✍️ Proponer algo</Link>
      </div>
      {!configurado && <AvisoConfig />}
      {error && <p className="aviso">{error}</p>}
      {configurado && !lista && !error && <Cargando />}
      {lista?.length === 0 && <p className="suave">Todavía no hay propuestas. Sé la primera persona en proponer algo.</p>}
      {lista?.map((p) => {
        const dias = p.estado === 'entregada' ? diasSinRespuesta(p.fecha_entrega, new Date()) : null
        return (
          <Link to={`/participa/propuesta/${p.id}`} key={p.id} className="vidrio tarjeta lista-item" style={{ marginTop: 10, textDecoration: 'none', color: 'inherit' }}>
            {p.foto_path ? <img src={urlFoto(p.foto_path)} alt="" style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover' }} /> : <div className="punto-color" style={{ background: 'var(--bugambilia)' }} />}
            <div style={{ flex: 1 }}>
              <b>{p.titulo}</b>
              <div className="chico suave">{NOMBRE_CATEGORIA[p.categoria]} · {[p.colonia, p.municipio].filter(Boolean).join(', ')}</div>
              <div className="chico">{ESTADO[p.estado]} · ✍️ {conteo[p.id] ?? 0} vecinos</div>
              {dias !== null && <div className="chico" style={{ color: 'var(--bugambilia)', fontWeight: 700 }}>{dias} días sin respuesta</div>}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
