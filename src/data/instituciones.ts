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
    contacto: 'En Cuernavaca eligen ayudante: Acapantzingo, Amatitlán, Chamilpa, Chapultepec, Chipitlán, San Antón, Ahuacatitlán, Tetela del Monte, Tlaltenango, Buena Vista del Monte y Ahuatepec. En otras colonias, ve directo al Ayuntamiento.',
    fuente: 'Convocatoria de Ayudantes Municipales 2025, Ayuntamiento de Cuernavaca', por_confirmar: false,
  },
  {
    nombre: 'Ayuntamiento de Cuernavaca · Desarrollo Sustentable y Servicios Públicos', nivel: 'Municipal',
    que_hace: 'Recolección de basura, limpieza de calles y retiro de tiraderos en vía pública.',
    cuando_acudir: 'Basura tirada en la calle, el camión no pasa, contenedor lleno o roto.',
    contacto: 'Tiraderos: Tel. 777 310 00 00. Conmutador del Ayuntamiento: 777 329 5500 (lunes a viernes, 8:00 a 16:00). Motolinía 2, Centro.',
    fuente: 'Boletín B1016 del Ayuntamiento de Cuernavaca, 14 de marzo de 2026, y cuernavaca.gob.mx', por_confirmar: false,
  },
  {
    nombre: 'Ayuntamiento de Cuernavaca · Fiscalía Ambiental municipal', nivel: 'Municipal',
    que_hace: 'Atiende denuncias ambientales dentro del municipio, como quema o tiraderos clandestinos.',
    cuando_acudir: 'Cuando alguien tira basura de forma repetida o hay daño ambiental en tu colonia.',
    contacto: 'Reporta al 777 310 00 00; el Ayuntamiento turna a la Fiscalía Ambiental a quien tira basura.',
    fuente: 'Boletín B1016 del Ayuntamiento de Cuernavaca, 14 de marzo de 2026', por_confirmar: false,
  },
  {
    nombre: 'Secretaría de Desarrollo Sustentable de Morelos (SDS)', nivel: 'Estatal',
    que_hace: 'Política ambiental del estado y programas como Trueque Verde, Llantatón, Ponte las Pilas, Reciclatrón y Parques Raíces.',
    cuando_acudir: 'Para sumarte a sus programas o proponer acciones a nivel estatal.',
    contacto: 'Tel. 777 312 37 56. Para denuncias ambientales usa PROPAEM: 777 317 55 99.',
    fuente: 'Documento oficial de la SDS en mir.morelos.gob.mx, mayo de 2026', por_confirmar: false,
  },
  {
    nombre: 'Procuraduría de Protección al Ambiente de Morelos (PROPAEM)', nivel: 'Estatal',
    que_hace: 'Recibe denuncias ambientales y vigila que se cumpla la ley ambiental del estado.',
    cuando_acudir: 'Cuando el municipio no responde o el daño es grave, como un tiradero grande o en barranca.',
    contacto: 'Tel. 777 317 55 99 · denuncias.propaem@morelos.gob.mx. Puedes pedir que guarden en secreto tu nombre (LGEEPA art. 190).',
    fuente: 'Comunicados del Gobierno de Morelos, 2026 (morelos.gob.mx)', por_confirmar: false,
  },
  {
    nombre: 'Comisión Nacional del Agua (CONAGUA)', nivel: 'Federal',
    que_hace: 'Se encarga de los cauces de ríos y barrancas que son zona federal.',
    cuando_acudir: 'Basura o descargas dentro del cauce de una barranca o río.',
    contacto: 'Línea gratuita 800 CONAGUA (800 266 2482) · conmutador 55 5174 4000. También puedes denunciar ante PROPAEM (777 317 55 99), que lo turna a CONAGUA.',
    fuente: 'Comunicado oficial de CONAGUA en gob.mx (línea 800 CONAGUA)', por_confirmar: false,
  },
  {
    nombre: 'Coordinación de Desarrollo Sustentable UAEM', nivel: 'UAEM',
    que_hace: 'Acopio y compostaje del campus, Promotores Ambientales, talleres, recorridos y servicio social.',
    cuando_acudir: 'Si eres de la UAEM y quieres llevar residuos, capacitarte o proponer algo para tu facultad.',
    contacto: 'Campus Chamilpa. Recibe propuestas de estudiantes.',
    fuente: 'Entrevista del equipo, 2 de diciembre de 2026', por_confirmar: false,
  },
  {
    nombre: 'PROGAU · Programa de Gestión Ambiental Universitario', nivel: 'UAEM',
    que_hace: 'Programa de la UAEM para manejar los residuos del campus con el código de 5 colores.',
    cuando_acudir: 'Dudas sobre en qué bote va cada cosa dentro de la universidad.',
    contacto: 'A través de la Coordinación de Desarrollo Sustentable UAEM.',
    fuente: 'Entrevista del equipo, 2 de diciembre de 2026, y procedimiento P-SGA-008 de la UAEM', por_confirmar: false,
  },
]
