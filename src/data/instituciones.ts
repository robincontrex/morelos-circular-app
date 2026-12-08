// ¿Quién hace qué? Lo marcado por_confirmar aún lo verifica el equipo. Sin datos inventados: si no hay contacto confirmado, se dice dónde buscarlo.
export type Institucion = {
  nombre: string
  nivel: 'Municipal' | 'Estatal' | 'Federal' | 'UAEM' | 'Colonia'
  que_hace: string
  cuando_acudir: string
  contacto: string
  fuente: string
  por_confirmar: boolean
}

export const INSTITUCIONES: Institucion[] = [
  {
    nombre: 'Ayudantía municipal de tu colonia', nivel: 'Colonia',
    que_hace: 'El ayudante representa a la colonia ante el Ayuntamiento y puede presentar una petición a nombre de todos.',
    cuando_acudir: 'Primero que nada: para problemas de tu colonia y para entregar un oficio firmado por vecinos.',
    contacto: 'Pregunta en tu colonia dónde está la ayudantía (por ejemplo, Acapantzingo tiene una).',
    fuente: 'Ayuntamiento de Cuernavaca', por_confirmar: true,
  },
  {
    nombre: 'Ayuntamiento de Cuernavaca · Servicios Públicos', nivel: 'Municipal',
    que_hace: 'Recolección de basura, limpieza de calles y retiro de tiraderos en vía pública.',
    cuando_acudir: 'Basura tirada en la calle, el camión no pasa, contenedor lleno o roto.',
    contacto: 'Tel. 777 310 00 00',
    fuente: 'Boletín del Ayuntamiento de Cuernavaca, marzo de 2026', por_confirmar: true,
  },
  {
    nombre: 'Ayuntamiento de Cuernavaca · Fiscalía Ambiental municipal', nivel: 'Municipal',
    que_hace: 'Atiende denuncias ambientales dentro del municipio, como quema o tiraderos clandestinos.',
    cuando_acudir: 'Cuando alguien tira basura de forma repetida o hay daño ambiental en tu colonia.',
    contacto: 'Por confirmar. Pregunta en el Ayuntamiento o en tu ayudantía.',
    fuente: 'Ayuntamiento de Cuernavaca', por_confirmar: true,
  },
  {
    nombre: 'Secretaría de Desarrollo Sustentable de Morelos (SDS)', nivel: 'Estatal',
    que_hace: 'Política ambiental del estado y programas como Trueque Verde, Llantatón, Ponte Pilas y Parques Raíces.',
    cuando_acudir: 'Para sumarte a sus programas o proponer acciones a nivel estatal.',
    contacto: 'Página y redes oficiales de la SDS Morelos.',
    fuente: 'Plan Estatal de Desarrollo 2025-2030, eje transversal Desarrollo sostenible', por_confirmar: true,
  },
  {
    nombre: 'Procuraduría de Protección al Ambiente de Morelos (PROPAEM)', nivel: 'Estatal',
    que_hace: 'Recibe denuncias ambientales y vigila que se cumpla la ley ambiental del estado.',
    cuando_acudir: 'Cuando el municipio no responde o el daño es grave, como un tiradero grande o en barranca.',
    contacto: 'Por confirmar. Puedes pedir que guarden en secreto tu nombre (LGEEPA art. 190).',
    fuente: 'Investigación del equipo, diciembre de 2026', por_confirmar: true,
  },
  {
    nombre: 'Comisión Nacional del Agua (CONAGUA)', nivel: 'Federal',
    que_hace: 'Se encarga de los cauces de ríos y barrancas que son zona federal.',
    cuando_acudir: 'Basura o descargas dentro del cauce de una barranca o río.',
    contacto: 'Oficina de CONAGUA en Morelos. Por confirmar.',
    fuente: 'Investigación del equipo, diciembre de 2026', por_confirmar: true,
  },
  {
    nombre: 'Dirección de Desarrollo Sustentable UAEM', nivel: 'UAEM',
    que_hace: 'Acopio y compostaje del campus, Promotores Ambientales, talleres, recorridos y servicio social.',
    cuando_acudir: 'Si eres de la UAEM y quieres llevar residuos, capacitarte o proponer algo para tu facultad.',
    contacto: 'Campus Chamilpa. Recibe propuestas de estudiantes.',
    fuente: 'Entrevista del equipo, 2 de diciembre de 2026', por_confirmar: false,
  },
  {
    nombre: 'PROGAU · Programa de Gestión Ambiental Universitario', nivel: 'UAEM',
    que_hace: 'Programa de la UAEM para manejar los residuos del campus con el código de 5 colores.',
    cuando_acudir: 'Dudas sobre en qué bote va cada cosa dentro de la universidad.',
    contacto: 'A través de la Dirección de Desarrollo Sustentable UAEM.',
    fuente: 'Entrevista del equipo, 2 de diciembre de 2026', por_confirmar: true,
  },
]
