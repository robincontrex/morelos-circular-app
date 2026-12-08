import { RESIDUOS, type Residuo } from '../data/residuos'

export type Categoria = 'organico' | 'papel' | 'valorizable' | 'pet' | 'no_valorizable' | 'especial'
export type Contexto = { uaem: boolean }
export type Bote = { color: string; nombre: string; hex: string; porConfirmar?: boolean }

export const CATEGORIAS: Categoria[] = ['organico', 'papel', 'valorizable', 'pet', 'no_valorizable', 'especial']

export function normalizar(t: string): string {
  return t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function puntaje(r: Residuo, q: string): number {
  const nombres = [r.nombre, ...r.sinonimos].map(normalizar)
  let mejor = 0
  for (const n of nombres) {
    if (n === q) mejor = Math.max(mejor, 100)
    else if (n.startsWith(q)) mejor = Math.max(mejor, 80)
    else if (n.includes(q)) mejor = Math.max(mejor, 60)
    else if (q.includes(n) && n.length >= 3) mejor = Math.max(mejor, 50 + n.length / 10)
    else {
      const palabras = q.split(' ').filter((p) => p.length >= 3)
      const hits = palabras.filter((p) => n.includes(p)).length
      if (hits) mejor = Math.max(mejor, (30 * hits) / palabras.length)
    }
  }
  return mejor
}

export function buscarResiduo(texto: string): Residuo[] {
  const q = normalizar(texto)
  if (!q) return []
  return RESIDUOS.map((r) => ({ r, p: puntaje(r, q) }))
    .filter((x) => x.p >= 20)
    .sort((a, b) => b.p - a.p)
    .map((x) => x.r)
}

const UAEM: Record<Exclude<Categoria, 'especial'>, Bote> = {
  organico: { color: 'verde', nombre: 'Bote verde · Orgánicos', hex: '#2E9E44' },
  papel: { color: 'amarillo', nombre: 'Bote amarillo · Papel y cartón', hex: '#F2C200' },
  valorizable: { color: 'blanco', nombre: 'Bote blanco · Otros valorizables', hex: '#FFFFFF' },
  pet: { color: 'azul', nombre: 'Bote azul · PET', hex: '#1E6FD9' },
  no_valorizable: { color: 'gris', nombre: 'Bote gris · No valorizables', hex: '#8A8A8A' },
}

const ESPECIAL: Bote = { color: 'morado', nombre: 'Acopio especial (no va al bote)', hex: '#9B5DE5' }

export function bote(cat: Categoria, ctx: Contexto): Bote {
  if (cat === 'especial') return ESPECIAL
  if (ctx.uaem) return UAEM[cat]
  if (cat === 'organico') return { color: 'verde', nombre: 'Orgánico', hex: '#2E9E44', porConfirmar: true }
  if (cat === 'no_valorizable') return { color: 'gris', nombre: 'Sanitario / no reciclable', hex: '#8A8A8A', porConfirmar: true }
  return { color: 'azul', nombre: 'Reciclable', hex: '#1E6FD9', porConfirmar: true }
}

export type ResultadoIA = { objeto: string; categoria: Categoria }
export type Clasificacion = { fuente: 'catalogo' | 'ia' | 'ninguna'; residuo?: Residuo; categoria?: Categoria; objeto?: string }

export async function clasificarConRespaldo(
  foto: Blob,
  _ctx: Contexto,
  llamarIA: (b: Blob) => Promise<ResultadoIA>,
): Promise<Clasificacion> {
  let ia: ResultadoIA
  try {
    ia = await llamarIA(foto)
  } catch {
    return { fuente: 'ninguna' }
  }
  if (!ia?.objeto) return { fuente: 'ninguna' }
  const enCatalogo = buscarResiduo(ia.objeto)[0]
  if (enCatalogo) return { fuente: 'catalogo', residuo: enCatalogo, categoria: enCatalogo.categoria, objeto: ia.objeto }
  if (CATEGORIAS.includes(ia.categoria)) return { fuente: 'ia', categoria: ia.categoria, objeto: ia.objeto }
  return { fuente: 'ninguna', objeto: ia.objeto }
}
