import { TELEFONOS } from '../data/telefonos'
import { normalizar } from './clasificar'

export type Coord = { lat: number; lng: number }

export const RADIO_ZONA_M = 500
export const CENTRO_CUERNAVACA: Coord = { lat: 18.9242, lng: -99.2216 }
export const CAMPUS_CHAMILPA: Coord = { lat: 18.981, lng: -99.237 }

export function distanciaM(a: Coord, b: Coord): number {
  const R = 6371000
  const rad = (g: number) => (g * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

export type ResultadoFirma = { ok: boolean; distancia?: number; motivo?: 'sin_ubicacion' | 'fuera_de_zona' }

export function puedeFirmar(yo: Coord | null, propuesta: Coord, radio = RADIO_ZONA_M): ResultadoFirma {
  if (!yo) return { ok: false, motivo: 'sin_ubicacion' }
  const d = distanciaM(yo, propuesta)
  if (d > radio) return { ok: false, distancia: Math.round(d), motivo: 'fuera_de_zona' }
  return { ok: true, distancia: Math.round(d) }
}

export function redondear(c: Coord): Coord {
  const r = (n: number) => Math.round(n * 1000) / 1000
  return { lat: r(c.lat), lng: r(c.lng) }
}

export function enCampusUAEM(c: Coord | null): boolean {
  return !!c && distanciaM(c, CAMPUS_CHAMILPA) <= 800
}

export type Telefono = { municipio: string; telefono: string | null; porConfirmar: boolean; fuente?: string }

export function telefonoMunicipio(nombre: string): Telefono | null {
  const n = normalizar(nombre)
  return TELEFONOS.find((t) => normalizar(t.municipio) === n || n.includes(normalizar(t.municipio))) ?? null
}

/** dias: 0 = domingo … 6 = sábado. null si no se conocen. */
export function hoyNoPasaCamion(dias: number[] | null, hoy: Date): boolean | null {
  if (!dias || dias.length === 0) return null
  return !dias.includes(hoy.getDay())
}

export type Ubicacion = { ok: true; coord: Coord; precision: number } | { ok: false; motivo: 'permiso' | 'no_disponible' | 'tiempo' }

export function obtenerUbicacion(tiempoMs = 12000): Promise<Ubicacion> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve({ ok: false, motivo: 'no_disponible' })
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ ok: true, coord: { lat: p.coords.latitude, lng: p.coords.longitude }, precision: p.coords.accuracy }),
      (e) => resolve({ ok: false, motivo: e.code === 1 ? 'permiso' : e.code === 3 ? 'tiempo' : 'no_disponible' }),
      { enableHighAccuracy: true, timeout: tiempoMs, maximumAge: 30000 },
    )
  })
}

export const MENSAJE_UBICACION: Record<'permiso' | 'no_disponible' | 'tiempo', string> = {
  permiso: 'Necesitamos tu ubicación. Actívala en los ajustes del navegador o de la app y vuelve a intentar.',
  no_disponible: 'No pudimos obtener tu ubicación. Revisa que el GPS esté encendido.',
  tiempo: 'Tardó demasiado en encontrar tu ubicación. Sal a un lugar abierto e intenta de nuevo.',
}
