import { telefonoMunicipio } from './geo'

export type Problema = 'tiradero' | 'barranca' | 'quema' | 'camion'

export const PROBLEMAS: [Problema, string][] = [
  ['tiradero', 'Basura tirada en la calle'],
  ['barranca', 'Basura en barranca o río'],
  ['quema', 'Están quemando basura'],
  ['camion', 'No pasó el camión'],
]

export type Ruta = { quien: string; telefono: string | null; correo?: string; porConfirmar: boolean; nota: string }

export const PROPAEM = { telefono: '777 317 55 99', correo: 'denuncias.propaem@morelos.gob.mx' }

/** A quién le toca cada problema, con datos verificados (diciembre de 2026). */
export function rutaReporte(problema: Problema, municipio: string): Ruta {
  if (problema === 'barranca')
    return {
      quien: 'PROPAEM (Procuraduría de Protección al Ambiente de Morelos)', telefono: PROPAEM.telefono, correo: PROPAEM.correo, porConfirmar: false,
      nota: 'Si la basura está dentro del cauce del río, también es zona federal de CONAGUA. Puedes pedir que guarden tu nombre en secreto.',
    }
  const tel = telefonoMunicipio(municipio)
  const quien = `Ayuntamiento de ${municipio}`
  const base = tel?.telefono
    ? { quien, telefono: tel.telefono, porConfirmar: tel.porConfirmar }
    : { quien, telefono: null, porConfirmar: true }
  if (problema === 'quema')
    return { ...base, nota: 'Si hay fuego activo o peligro, llama primero al 911. En Cuernavaca el Ayuntamiento turna la quema a la Fiscalía Ambiental.' }
  if (problema === 'camion')
    return { ...base, nota: tel?.telefono ? 'Ten a la mano tu colonia y el día en que debía pasar.' : 'Aún no tenemos el número de este municipio: pregunta en tu ayudantía.' }
  return { ...base, nota: tel?.telefono ? 'Al llamar, pide un número de folio y anótalo aquí.' : 'Aún no tenemos el número de este municipio: acude a tu ayudantía o al Ayuntamiento.' }
}

const QUE: Record<Problema, string> = {
  tiradero: 'reportar basura tirada en la vía pública',
  barranca: 'denunciar basura tirada en una barranca',
  quema: 'reportar que están quemando basura',
  camion: 'reportar que no pasó el camión de la basura',
}

export function mensajeReporte(o: { problema: Problema; tipo?: string; colonia?: string; municipio?: string; cerca?: string; fecha: Date }): string {
  const fecha = o.fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
  const hora = o.fecha.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
  const lugar = [o.colonia, o.municipio].filter(Boolean).join(', ')
  return `Buen día, quiero ${QUE[o.problema]}` +
    (o.tipo ? ` (${o.tipo.toLowerCase()})` : '') +
    (lugar ? ` en la colonia ${lugar}` : '') +
    (o.cerca ? `, cerca de ${o.cerca}` : '') +
    `. Lo vi el ${fecha} a las ${hora} y tengo foto como evidencia. ¿Me puede dar un número de folio, por favor?`
}

export function correoPropaem(asunto: string, cuerpo: string): string {
  return `mailto:${PROPAEM.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`
}
