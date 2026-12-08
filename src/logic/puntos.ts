export const PUNTOS_POR_KG = 10
export const KG_POR_BOTELLA = 0.025
export const KG_PERSONA_DIA = 1.1 // Cuernavaca: 469 t/día, 1.10 kg/hab/día (Plan de Acción Climática Municipal)

export type Insignia = { nombre: string; icono: string; descripcion: string }

type Regla = Insignia & { cumple: (kilos: number, reportes: number, firmas: number) => boolean }

const REGLAS: Regla[] = [
  { nombre: 'Separador novato', icono: '🌱', descripcion: 'Tu primer kilo reciclado', cumple: (k) => k >= 1 },
  { nombre: 'Héroe del PET', icono: '🧴', descripcion: '10 kg reciclados', cumple: (k) => k >= 10 },
  { nombre: 'Transformador', icono: '🌺', descripcion: '40 kg: tu bugambilia floreció', cumple: (k) => k >= 40 },
  { nombre: 'Guardián de la barranca', icono: '🛡️', descripcion: '3 reportes publicados', cumple: (_k, r) => r >= 3 },
  { nombre: 'Vecino activo', icono: '✍️', descripcion: 'Firmaste una solicitud vecinal', cumple: (_k, _r, f) => f >= 1 },
]

export const TODAS_LAS_INSIGNIAS: Insignia[] = REGLAS.map(({ nombre, icono, descripcion }) => ({ nombre, icono, descripcion }))

export function puntosDe(entregas: { kilos: number }[], canjes: { costo: number }[]): number {
  const ganados = Math.floor(entregas.reduce((s, e) => s + e.kilos, 0) * PUNTOS_POR_KG)
  const gastados = canjes.reduce((s, c) => s + c.costo, 0)
  return Math.max(0, ganados - gastados)
}

export function insigniasDe(kilos: number, reportes: number, firmas: number): Insignia[] {
  return REGLAS.filter((r) => r.cumple(kilos, reportes, firmas)).map(({ nombre, icono, descripcion }) => ({ nombre, icono, descripcion }))
}

export function equivalencias(kilos: number): { botellas: number; diasPromedio: number } {
  return {
    botellas: Math.round(kilos / KG_POR_BOTELLA),
    diasPromedio: Math.round((kilos / KG_PERSONA_DIA) * 10) / 10,
  }
}
