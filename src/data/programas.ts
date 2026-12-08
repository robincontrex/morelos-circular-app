// Programas reales que puedes aprovechar. Lo marcado por_confirmar aún lo verifica el equipo.
export type Programa = {
  nombre: string
  institucion: string
  descripcion: string
  como_participar: string
  ods: string
  por_confirmar: boolean
}

export const PROGRAMAS: Programa[] = [
  {
    nombre: 'Trueque Verde', institucion: 'Secretaría de Desarrollo Sustentable de Morelos (SDS)',
    descripcion: 'Llevas PET, cartón, Tetra Pak, aluminio y papel limpios y los cambias por productos de la canasta básica, como arroz, frijol o aceite.',
    como_participar: 'Revisa fechas y sede en las redes de la SDS. Lleva tus residuos separados por tipo; la proporción de cambio la dicen en cada jornada.',
    ods: 'ODS 12.5', por_confirmar: false,
  },
  {
    nombre: 'Llantatón', institucion: 'SDS Morelos',
    descripcion: 'Acopio de llantas usadas para que no terminen en barrancas ni sean criadero de mosquitos. Se hace desde 2014.',
    como_participar: 'En la campaña de 2024 recibieron hasta 5 llantas por persona, no mayores a rin 18. El Centro Estatal de Economía Circular en Jiutepec recibe llantas gratis de lunes a viernes, 8:00 a 16:00.', ods: 'ODS 12.5', por_confirmar: true,
  },
  {
    nombre: 'Ponte las Pilas', institucion: 'SDS Morelos',
    descripcion: 'Contenedores permanentes para pilas usadas. Una pila tirada contamina suelo y agua.',
    como_participar: 'Junta tus pilas en un frasco y llévalas a un contenedor; están en centros comerciales, escuelas y oficinas públicas.', ods: 'ODS 12.4', por_confirmar: false,
  },
  {
    nombre: 'Reciclatrón', institucion: 'SDS Morelos',
    descripcion: 'Campaña de acopio de electrónicos, electrodomésticos que ya no usas y pilas. En 2026 juntó más de 10 toneladas en cada edición.',
    como_participar: 'Atento a la convocatoria en las redes de la SDS y lleva tus aparatos ese día.', ods: 'ODS 12.4', por_confirmar: false,
  },
  {
    nombre: 'Parques Raíces', institucion: 'SDS Morelos',
    descripcion: 'Crea y rehabilita espacios públicos con áreas verdes para convivir, hacer deporte y aprender. En Cuernavaca ya hay en Lomas de Ahuatlán y la colonia Satélite.',
    como_participar: 'Pregunta en tu ayudantía o en la SDS si tu colonia puede sumarse.', ods: 'ODS 11.7', por_confirmar: false,
  },
  {
    nombre: 'Promotores Ambientales UAEM', institucion: 'Coordinación de Desarrollo Sustentable UAEM',
    descripcion: 'Te capacitan para promover la separación en tu facultad. Dan constancia (alrededor de 20 horas).',
    como_participar: 'Acércate a la Coordinación de Desarrollo Sustentable en Chamilpa. También hay opción de servicio social.',
    ods: 'ODS 4.7', por_confirmar: false,
  },
  {
    nombre: 'Talleres y recorridos UAEM', institucion: 'Coordinación de Desarrollo Sustentable UAEM',
    descripcion: 'Talleres de separación y recorridos por la unidad de acopio y la planta de compostaje.',
    como_participar: 'Solicítalo con tu grupo a la Coordinación de Desarrollo Sustentable.', ods: 'ODS 4.7', por_confirmar: false,
  },
]
