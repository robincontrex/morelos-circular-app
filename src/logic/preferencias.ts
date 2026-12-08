// Preferencias de accesibilidad, avatar y colonia. Se guardan solo en el teléfono (localStorage).
export type Preferencias = { letraGrande: boolean; sinAnimaciones: boolean; leerVoz: boolean }
export const PREFS_INICIALES: Preferencias = { letraGrande: false, sinAnimaciones: false, leerVoz: false }

export type Apoyo = 'ninguno' | 'silla' | 'baston' | 'muletas' | 'protesis'
export type Peinado = 'corto' | 'largo' | 'rizado' | 'trenzas' | 'rapado' | 'velo'
export type Avatar = {
  piel: number // 0 a 5
  peinado: Peinado
  colorCabello: number // 0 a 4
  lentes: boolean
  auditivo: boolean
  apoyo: Apoyo
}
export const AVATAR_INICIAL: Avatar = { piel: 2, peinado: 'corto', colorCabello: 0, lentes: false, auditivo: false, apoyo: 'ninguno' }

export type MiColonia = { municipio: string; colonia: string }

export const CLAVES = { prefs: 'mc-prefs', avatar: 'mc-avatar', colonia: 'mc-colonia', bienvenida: 'mc-bienvenida' } as const

export function leerGuardado<T extends object>(texto: string | null, inicial: T): T {
  if (!texto) return inicial
  try {
    const v = JSON.parse(texto)
    return v && typeof v === 'object' ? { ...inicial, ...v } : inicial
  } catch {
    return inicial
  }
}

export function clasesDePreferencias(p: Preferencias): string[] {
  return [p.letraGrande && 'letra-grande', p.sinAnimaciones && 'sin-animaciones'].filter(Boolean) as string[]
}
