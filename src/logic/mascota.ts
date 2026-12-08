export type Etapa = 0 | 1 | 2 | 3 | 4
export type Animo = 'feliz' | 'normal' | 'triste'

export const NOMBRE_MASCOTA = 'Bugui'
const UMBRALES = [0, 1, 5, 15, 40] // kg
export const NOMBRE_ETAPA = ['Botellita', 'Con brote', 'Maceta', 'Botón de bugambilia', 'Bugambilia en flor']

export function etapaMascota(kilos: number): Etapa {
  let e = 0
  for (let i = 0; i < UMBRALES.length; i++) if (kilos >= UMBRALES[i]) e = i
  return e as Etapa
}

export function siguienteUmbral(kilos: number): number | null {
  return UMBRALES.find((u) => u > kilos) ?? null
}

/** Hambre de 0 (llenito) a 100: sube 25 por cada día desde la última comida o actividad. Sin datos = 50. */
export function hambreDesde(iso: string | null | undefined, hoy: Date): number {
  if (!iso) return 50
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return 50
  const horas = (hoy.getTime() - t) / 3600000
  return Math.min(100, Math.max(0, Math.round((horas * 25) / 24)))
}

export function animoDeHambre(h: number): Animo {
  if (h < 40) return 'feliz'
  if (h < 70) return 'normal'
  return 'triste'
}

export function diasDesde(iso: string | null | undefined, hoy: Date): number | null {
  if (!iso) return null
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return null
  return Math.max(0, Math.floor((hoy.getTime() - t) / 86400000))
}

export function fraseMascota(animo: Animo, nombre?: string | null): string {
  const quien = nombre ? `, ${nombre}` : ''
  if (animo === 'feliz') return `¡Qué bien vamos${quien}! Cada botella que separas es una flor más para Morelos.`
  if (animo === 'triste') return `Tengo hambre${quien}… ¿me das algo de comer? Separa un residuo conmigo.`
  return `Hola${quien}, soy ${NOMBRE_MASCOTA}, guardián de las barrancas. ¿Separamos algo hoy?`
}

export const CONSEJOS = [
  'Lleva tu termo y tu toper: un vaso desechable se usa 10 minutos y dura años en la basura.',
  'Di "sin popote" y "sin bolsa, gracias". Lo mejor es la basura que nunca se genera.',
  'Dale segunda vida a las cosas: un frasco de vidrio sirve para guardar semillas, botones o especias.',
  'Antes de tirar ropa o juguetes, dónalos, regálalos o cámbialos con tus vecinos.',
  'Repara antes de comprar: un zapatero o un técnico le alargan la vida a lo que ya tienes.',
  'Compra a granel o en envases grandes: menos empaques, menos basura.',
  'Con las cáscaras de fruta y verdura puedes hacer composta y abonar tus plantas.',
  'Enjuaga y aplasta tus botellas: ocupan menos y se reciclan mejor.',
  'El unicel casi no se recicla. Evítalo y pide que te sirvan en tu propio recipiente.',
  'Las pilas nunca van a la basura: llévalas a un contenedor de Ponte las Pilas.',
  'Si la basura se queda junto a la barranca y llueve, termina en el agua. ¡Repórtalo!',
  'En la UAEM el bote verde es solo para frutas y verduras.',
]

/** Pone la prenda si no la trae, o se la quita si ya la trae. Sin duplicados, orden estable. */
export function alternarPuesto(puesto: string[], a: string): string[] {
  const unicos = [...new Set(puesto)]
  return unicos.includes(a) ? unicos.filter((x) => x !== a) : [...unicos, a]
}
