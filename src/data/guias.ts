export type CategoriaPropuesta = 'acopio' | 'tiradero' | 'barranca' | 'contenedor' | 'limpieza' | 'otro'

export type Guia = {
  autoridad: string
  oficina: string
  que_llevar: string[]
  que_pedir: string
  sugerir_ayudante: true
  por_confirmar: boolean
}

const LLEVAR_BASE = ['El oficio impreso con dos copias (una es tu acuse)', 'Fotos de la bitácora impresas o en el celular']

export const NOMBRE_CATEGORIA: Record<CategoriaPropuesta, string> = {
  acopio: 'Punto de acopio', tiradero: 'Tiradero', barranca: 'Barranca o río', contenedor: 'Contenedor',
  limpieza: 'Jornada de limpieza / adoptar un espacio', otro: 'Otro',
}

export const GUIAS: Record<CategoriaPropuesta, Guia> = {
  acopio: {
    autoridad: 'Ayuntamiento de tu municipio, Servicios Públicos; o la Secretaría de Desarrollo Sustentable de Morelos',
    oficina: 'Oficialía de partes del Ayuntamiento o de la SDS',
    que_llevar: [...LLEVAR_BASE, 'Propuesta del lugar y horario del punto de acopio'],
    que_pedir: 'Instalar un punto de acopio de residuos separados con horario fijo y aviso a los vecinos.',
    sugerir_ayudante: true, por_confirmar: true,
  },
  tiradero: {
    autoridad: 'Ayuntamiento de tu municipio, Servicios Públicos',
    oficina: 'Oficialía de partes del Ayuntamiento (en Cuernavaca también puedes llamar al 777 310 00 00)',
    que_llevar: [...LLEVAR_BASE, 'Ubicación del tiradero y días en que se tira basura'],
    que_pedir: 'Retirar el tiradero, poner señalización y revisar el horario del camión en la zona.',
    sugerir_ayudante: true, por_confirmar: true,
  },
  barranca: {
    autoridad: 'Ayuntamiento de tu municipio; si no responde, PROPAEM; si es dentro del cauce, CONAGUA',
    oficina: 'Oficialía de partes del Ayuntamiento; después PROPAEM (777 317 55 99) o la oficina de CONAGUA en Morelos',
    que_llevar: [...LLEVAR_BASE, 'Ubicación de la barranca y si hay agua corriendo'],
    que_pedir: 'Limpiar la barranca, evitar que se siga tirando basura y vigilar el cauce. Puedes pedir reserva de identidad (LGEEPA art. 190).',
    sugerir_ayudante: true, por_confirmar: true,
  },
  contenedor: {
    autoridad: 'Ayuntamiento de tu municipio, Servicios Públicos',
    oficina: 'Oficialía de partes del Ayuntamiento',
    que_llevar: [...LLEVAR_BASE, 'Dónde proponen el contenedor y por qué ahí'],
    que_pedir: 'Instalar un contenedor con tapa, lejos de barrancas y escuelas, con recolección frecuente.',
    sugerir_ayudante: true, por_confirmar: true,
  },
  limpieza: {
    autoridad: 'Ayuntamiento de tu municipio; para adoptar el espacio, programa de adopción de espacios públicos',
    oficina: 'Oficialía de partes del Ayuntamiento o la SDS (Parques Raíces)',
    que_llevar: [...LLEVAR_BASE, 'Fecha propuesta y número de voluntarios'],
    que_pedir: 'Apoyo con herramientas, bolsas y retiro de lo recolectado; y la adopción del espacio público por los vecinos.',
    sugerir_ayudante: true, por_confirmar: true,
  },
  otro: {
    autoridad: 'Ayuntamiento de tu municipio',
    oficina: 'Oficialía de partes del Ayuntamiento',
    que_llevar: LLEVAR_BASE,
    que_pedir: 'Lo que la colonia propone, explicado en pocas palabras.',
    sugerir_ayudante: true, por_confirmar: true,
  },
}

export function guiaPara(c: string): Guia {
  return GUIAS[(c in GUIAS ? c : 'otro') as CategoriaPropuesta]
}
