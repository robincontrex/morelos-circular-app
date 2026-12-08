import { normalizar } from './clasificar'

// Poblados de Cuernavaca que eligen Ayudante Municipal (periodo 2025-2027).
// Fuente: Convocatoria del Ayuntamiento de Cuernavaca para la elección del 23 de marzo de 2025,
// y convocatoria propia de Ahuatepec. Los nombres de las personas no se publican aquí.
export type Ayudantia = { poblado: string; alias: string[]; fuente: string }

const CONVOCATORIA = 'Convocatoria de Ayudantes Municipales 2025, Ayuntamiento de Cuernavaca (elección del 23 de marzo de 2025)'

export const AYUDANTIAS_CUERNAVACA: Ayudantia[] = [
  { poblado: 'San Miguel Acapantzingo', alias: ['acapantzingo'], fuente: CONVOCATORIA },
  { poblado: 'Amatitlán', alias: ['amatitlan'], fuente: CONVOCATORIA },
  { poblado: 'San Lorenzo Chamilpa', alias: ['chamilpa'], fuente: CONVOCATORIA },
  { poblado: 'Chapultepec', alias: ['chapultepec'], fuente: CONVOCATORIA },
  { poblado: 'Chipitlán', alias: ['chipitlan'], fuente: CONVOCATORIA },
  { poblado: 'San Antón', alias: ['san anton'], fuente: CONVOCATORIA },
  { poblado: 'Santa María Ahuacatitlán', alias: ['ahuacatitlan'], fuente: CONVOCATORIA },
  { poblado: 'Tetela del Monte', alias: ['tetela del monte', 'tetela'], fuente: CONVOCATORIA },
  { poblado: 'Tlaltenango', alias: ['tlaltenango'], fuente: CONVOCATORIA },
  { poblado: 'Buena Vista del Monte', alias: ['buena vista del monte', 'buenavista del monte'], fuente: CONVOCATORIA },
  { poblado: 'Ahuatepec', alias: ['ahuatepec'], fuente: 'Convocatoria de la Ayudantía Municipal de Ahuatepec 2025, Ayuntamiento de Cuernavaca' },
]

/** Ayudantía del poblado al que pertenece la colonia, o null si no tiene (o no es Cuernavaca). */
export function ayudantiaDe(municipio: string, colonia: string): Ayudantia | null {
  if (!colonia || !normalizar(municipio).includes('cuernavaca')) return null
  const c = normalizar(colonia)
  return AYUDANTIAS_CUERNAVACA.find((a) => a.alias.some((al) => c.includes(al))) ?? null
}
