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
    descripcion: 'Llevas residuos separados y limpios y los cambias por plantas o productos locales.',
    como_participar: 'Revisa fechas y sede en las redes de la SDS. Lleva tus residuos separados por tipo.',
    ods: 'ODS 12.5', por_confirmar: true,
  },
  {
    nombre: 'Llantatón', institucion: 'SDS Morelos',
    descripcion: 'Acopio de llantas usadas para que no terminen en barrancas ni sean criadero de mosquitos.',
    como_participar: 'Atento a la convocatoria. Lleva llantas sin rin.', ods: 'ODS 12.5', por_confirmar: true,
  },
  {
    nombre: 'Ponte Pilas', institucion: 'SDS Morelos',
    descripcion: 'Contenedores para pilas usadas. Una pila tirada contamina suelo y agua.',
    como_participar: 'Junta tus pilas en un frasco y llévalas al contenedor más cercano.', ods: 'ODS 12.4', por_confirmar: true,
  },
  {
    nombre: 'Parques Raíces', institucion: 'SDS Morelos',
    descripcion: 'Rescate de espacios públicos con participación de los vecinos.',
    como_participar: 'Pregunta en tu ayudantía o en la SDS si tu colonia puede sumarse.', ods: 'ODS 11.7', por_confirmar: true,
  },
  {
    nombre: 'Promotores Ambientales UAEM', institucion: 'Dirección de Desarrollo Sustentable UAEM',
    descripcion: 'Te capacitan para promover la separación en tu facultad. Dan constancia (alrededor de 20 horas).',
    como_participar: 'Acércate a la Dirección de Desarrollo Sustentable en Chamilpa. También hay opción de servicio social.',
    ods: 'ODS 4.7', por_confirmar: false,
  },
  {
    nombre: 'Talleres y recorridos UAEM', institucion: 'Dirección de Desarrollo Sustentable UAEM',
    descripcion: 'Talleres de separación y recorridos por la unidad de acopio y la planta de compostaje.',
    como_participar: 'Solicítalo con tu grupo a la Dirección de Desarrollo Sustentable.', ods: 'ODS 4.7', por_confirmar: false,
  },
]
