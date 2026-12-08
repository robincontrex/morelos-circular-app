// Copia local de supabase/seed.sql: el mapa se ve aunque no haya conexión.
export type PuntoAcopio = {
  id: string
  nombre: string
  lat: number
  lng: number
  recibe: string[]
  horario: string | null
  tipo: 'fijo' | 'evento' | 'tienda'
  fecha_inicio: string | null
  fecha_fin: string | null
  programa: string | null
  direccion: string | null
  por_confirmar: boolean
}

export const PUNTOS_BASE: PuntoAcopio[] = [
  {
    id: 'base-1', nombre: 'Unidad Universitaria de Acopio de Residuos (UAEM)', lat: 18.9813, lng: -99.2362,
    recibe: ['PET', 'papel y cartón', 'vidrio', 'aluminio', 'plásticos 2 y 4'], horario: 'Lunes a viernes, 9:00 a 16:00',
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Coordinación de Desarrollo Sustentable UAEM',
    direccion: 'Campus Chamilpa, Cuernavaca', por_confirmar: true,
  },
  {
    id: 'base-2', nombre: 'Planta Universitaria de Compostaje (UAEM)', lat: 18.9795, lng: -99.239,
    recibe: ['orgánicos (podas, frutas y verduras)'], horario: 'Lunes a viernes 8:00 a 20:00, sábado 8:00 a 14:00',
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Coordinación de Desarrollo Sustentable UAEM',
    direccion: 'Campus Chamilpa, Cuernavaca', por_confirmar: true,
  },
  {
    id: 'base-3', nombre: 'Reciclatrón Parque Chapultepec (mayo 2026)', lat: 18.9196, lng: -99.2149,
    recibe: ['electrónicos', 'PET', 'papel', 'vidrio'], horario: 'Fines de semana 11:00 a 17:00 (sábados más corto)',
    tipo: 'evento', fecha_inicio: '2026-05-01', fecha_fin: '2026-05-31', programa: 'Reciclatrón · Secretaría de Desarrollo Sustentable',
    direccion: 'Parque Estatal Barranca de Chapultepec, Cuernavaca', por_confirmar: true,
  },
]

/** Eventos solo se muestran entre sus fechas; los fijos siempre. */
export function puntoVigente(p: Pick<PuntoAcopio, 'tipo' | 'fecha_inicio' | 'fecha_fin'>, hoy: Date): boolean {
  if (p.tipo !== 'evento') return true
  const d = hoy.toISOString().slice(0, 10)
  if (p.fecha_inicio && d < p.fecha_inicio) return false
  if (p.fecha_fin && d > p.fecha_fin) return false
  return true
}
