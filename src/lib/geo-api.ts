import { distanciaM, type Coord } from '../logic/geo'

async function conTiempo<T>(p: (s: AbortSignal) => Promise<T>, ms = 8000): Promise<T | null> {
  const c = new AbortController()
  const t = setTimeout(() => c.abort(), ms)
  try {
    return await p(c.signal)
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

export type Lugar = { municipio: string; colonia: string }

/** Municipio y colonia con Nominatim (OpenStreetMap). Nunca lanza error. */
export async function municipioYColonia(c: Coord): Promise<Lugar> {
  const r = await conTiempo(async (signal) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=es&lat=${c.lat}&lon=${c.lng}`
    const res = await fetch(url, { signal })
    if (!res.ok) return null
    return res.json()
  })
  const a = r?.address ?? {}
  return {
    municipio: a.city || a.town || a.municipality || a.county || a.village || 'Municipio desconocido',
    colonia: a.suburb || a.neighbourhood || a.quarter || a.city_district || a.hamlet || '',
  }
}

export type Cercano = { tipo: 'escuela' | 'kinder' | 'barranca' | 'rio'; nombre: string; distancia: number }

/** Escuelas, kínders, barrancas y ríos cercanos con Overpass. Nunca lanza error. */
export async function lugaresCercanos(c: Coord, radio = 150): Promise<Cercano[]> {
  const q = `[out:json][timeout:7];(
    nwr(around:${radio},${c.lat},${c.lng})[amenity=kindergarten];
    nwr(around:${radio},${c.lat},${c.lng})[amenity=school];
    way(around:${radio},${c.lat},${c.lng})[waterway];
    nwr(around:${radio},${c.lat},${c.lng})[natural=valley];
  );out center 20;`
  const r = await conTiempo(async (signal) => {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: 'data=' + encodeURIComponent(q),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal,
    })
    if (!res.ok) return null
    return res.json()
  }, 9000)
  const salida: Cercano[] = []
  for (const e of r?.elements ?? []) {
    const lat = e.lat ?? e.center?.lat
    const lng = e.lon ?? e.center?.lon
    if (lat == null || lng == null) continue
    const t = e.tags ?? {}
    const tipo: Cercano['tipo'] =
      t.amenity === 'kindergarten' ? 'kinder'
        : t.amenity === 'school' ? 'escuela'
          : t.natural === 'valley' || /barranca/i.test(t.name ?? '') ? 'barranca'
            : 'rio'
    salida.push({ tipo, nombre: t.name ?? '', distancia: Math.round(distanciaM(c, { lat, lng })) })
  }
  salida.sort((a, b) => a.distancia - b.distancia)
  const vistos = new Set<string>()
  return salida.filter((x) => {
    const k = x.tipo + x.nombre
    if (vistos.has(k)) return false
    vistos.add(k)
    return true
  })
}

export const NOMBRE_CERCANO: Record<Cercano['tipo'], string> = {
  kinder: 'un kínder',
  escuela: 'una escuela',
  barranca: 'una barranca',
  rio: 'un río o arroyo',
}
