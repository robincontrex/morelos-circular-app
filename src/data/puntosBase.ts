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
    direccion: 'Campus Chamilpa, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-2', nombre: 'Planta Universitaria de Compostaje (UAEM)', lat: 18.9849, lng: -99.2366,
    recibe: ['orgánicos (podas, frutas y verduras)'], horario: 'Lunes a viernes 8:00 a 20:00, sábado 8:00 a 14:00',
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Coordinación de Desarrollo Sustentable UAEM',
    direccion: 'Campus Chamilpa, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-3', nombre: 'Reciclatrón Parque Chapultepec (mayo 2026)', lat: 18.9196, lng: -99.2149,
    recibe: ['electrónicos', 'PET', 'papel', 'vidrio'], horario: 'Fines de semana 11:00 a 17:00 (sábados más corto)',
    tipo: 'evento', fecha_inicio: '2026-05-01', fecha_fin: '2026-05-31', programa: 'Reciclatrón · Secretaría de Desarrollo Sustentable',
    direccion: 'Parque Estatal Barranca de Chapultepec, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-4', nombre: 'Centro de Acopio Atlacomulco (Nosotros Reciclamos)', lat: 18.9181, lng: -99.2263,
    recibe: ['PET y plásticos 2, 4 y 5', 'papel y cartón', 'Tetra Pak', 'latas y metales', 'vidrio', 'pilas', 'electrónicos'], horario: null,
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'Av. Atlacomulco 76, Acapantzingo, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-5', nombre: 'Centro de Acopio Lomas de Cortés (Nosotros Reciclamos)', lat: 18.9549, lng: -99.2168,
    recibe: ['PET y plásticos 2, 4 y 5', 'papel y cartón', 'Tetra Pak', 'latas y metales', 'vidrio', 'pilas', 'electrónicos'], horario: null,
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'Av. México 13, Ahuehuetitla, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-6', nombre: 'Centro de Acopio Lomas de Ahuatlán (Nosotros Reciclamos)', lat: 18.9543, lng: -99.2566,
    recibe: ['PET y plásticos 2, 4 y 5', 'papel y cartón', 'Tetra Pak', 'latas y metales', 'vidrio', 'pilas', 'electrónicos'], horario: null,
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'C. Las Ánimas s/n, junto a SAPAC, Lomas de Ahuatlán, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-7', nombre: 'Centro de Acopio Loma Verde (Nosotros Reciclamos)', lat: 18.9579, lng: -99.2124,
    recibe: ['PET y plásticos 2, 4 y 5', 'papel y cartón', 'Tetra Pak', 'latas y metales', 'vidrio', 'pilas', 'electrónicos'], horario: null,
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'C. Primavera esq. Cenzontle, Loma Verde, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-8', nombre: 'Reciclamanía · Walmart Express Río Mayo', lat: 18.9352, lng: -99.2076,
    recibe: ['PET y plásticos 2, 4 y 5', 'bolsas', 'cápsulas de café', 'papel y cartón', 'Tetra Pak', 'aluminio y hojalata', 'vidrio'], horario: 'Horario de la tienda',
    tipo: 'tienda', fecha_inicio: null, fecha_fin: null, programa: 'Walmart Reciclamanía · fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'Av. Río Mayo 1209, Vista Hermosa, Cuernavaca', por_confirmar: false,
  },
  {
    id: 'base-9', nombre: 'Reciclaje El Fénix (Jiutepec)', lat: 18.908, lng: -99.1685,
    recibe: ['PET y plásticos 2, 4 y 5', 'papel y cartón', 'latas y metales', 'vidrio', 'pilas', 'electrónicos'], horario: null,
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'C. Mirador 6, Pedregal de Tejalpa, Jiutepec', por_confirmar: false,
  },
  {
    id: 'base-10', nombre: 'Centro de Compostaje ECCACIV (Jiutepec)', lat: 18.862, lng: -99.1745,
    recibe: ['orgánicos de jardinería (podas, hojas, pasto)'], horario: 'Lunes a viernes 8:00 a 16:00, sábado 8:00 a 13:00',
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'Orquídeas 24, El Campanario, Jiutepec', por_confirmar: false,
  },
  {
    id: 'base-11', nombre: 'Mercadito Verde de Morelos (aceite de cocina)', lat: 18.9205, lng: -99.2155,
    recibe: ['aceite de cocina usado (en botella cerrada)'], horario: 'Primer y tercer domingo de cada mes',
    tipo: 'fijo', fecha_inicio: null, fecha_fin: null, programa: 'Fuente: catálogo UNAM Campus Morelos (mar 2025)',
    direccion: 'Parque Chapultepec, Cuernavaca', por_confirmar: false,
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
