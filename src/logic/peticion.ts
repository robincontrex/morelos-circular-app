export type Paso = 'esperar' | 'recordatorio' | 'escalar'

/** Días naturales desde la fecha de entrega (YYYY-MM-DD). 0 si es futura; null si no es válida. */
export function diasSinRespuesta(fechaEntrega: string | null | undefined, hoy: Date): number | null {
  if (!fechaEntrega || !/^\d{4}-\d{2}-\d{2}$/.test(fechaEntrega)) return null
  const [a, m, d] = fechaEntrega.split('-').map(Number)
  const entrega = Date.UTC(a, m - 1, d)
  if (Number.isNaN(entrega)) return null
  const h = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  return Math.max(0, Math.round((h - entrega) / 86400000))
}

export function siguientePaso(dias: number): Paso {
  if (dias < 10) return 'esperar'
  if (dias < 30) return 'recordatorio'
  return 'escalar'
}

export const CONSEJO_PASO: Record<Paso, string> = {
  esperar: 'Todavía es pronto. Mientras, sigan juntando evidencia y firmas.',
  recordatorio:
    'Ya pasó un buen tiempo. Pueden entregar un segundo oficio recordando que el artículo 8 de la Constitución obliga a la autoridad a responder por escrito en breve término.',
  escalar:
    'Sin respuesta después de un mes. Lleven el caso a otra instancia: la Procuraduría de Protección al Ambiente (PROPAEM), su ayudante municipal o una audiencia pública con el Ayuntamiento.',
}

/** Solicitudes entregadas, de la que más días lleva sin respuesta a la que menos. Sin fecha, al final. */
export function ordenarEsperando<T extends { fecha_entrega: string | null }>(lista: T[], hoy: Date): (T & { dias: number | null })[] {
  return lista
    .map((p) => ({ ...p, dias: diasSinRespuesta(p.fecha_entrega, hoy) }))
    .sort((a, b) => (b.dias ?? -1) - (a.dias ?? -1))
}
