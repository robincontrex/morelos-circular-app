import { useEffect, useState } from 'react'
import { useSesion } from './auth'
import { configurado, supabase } from './supabase'

export type Totales = {
  kilos: number; kilos_mes: number; entregas: number; reportes: number; firmas: number
  ultima_entrega: string | null; ultima_actividad: string | null
}

const VACIO: Totales = { kilos: 0, kilos_mes: 0, entregas: 0, reportes: 0, firmas: 0, ultima_entrega: null, ultima_actividad: null }

export function useTotales() {
  const { usuario } = useSesion()
  const [totales, setTotales] = useState<Totales>(VACIO)
  const [puntos, setPuntos] = useState(0)
  const [version, setVersion] = useState(0)
  useEffect(() => {
    if (!configurado || !usuario) { setTotales(VACIO); setPuntos(0); return }
    supabase.from('mis_totales').select('*').maybeSingle().then(({ data }) => data && setTotales(data as Totales))
    supabase.rpc('mis_puntos').then(({ data }) => setPuntos(typeof data === 'number' ? data : 0))
  }, [usuario, version])
  return { totales, puntos, recargar: () => setVersion((v) => v + 1) }
}
