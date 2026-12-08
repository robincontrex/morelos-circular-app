import { RESIDUOS, type Residuo } from '../data/residuos'
import { bote, CATEGORIAS, type Bote, type Contexto } from './clasificar'

/** Botes que se muestran en el juego, sin repetir color, en el orden de CATEGORIAS. */
export function botesDelJuego(ctx: Contexto): Bote[] {
  const vistos = new Set<string>()
  const lista: Bote[] = []
  for (const c of CATEGORIAS) {
    const b = bote(c, ctx)
    if (!vistos.has(b.color)) { vistos.add(b.color); lista.push(b) }
  }
  return lista
}

/** Un residuo al azar que no sea el anterior. */
export function residuoAlAzar(azar: () => number, anterior?: string): Residuo {
  const opciones = anterior ? RESIDUOS.filter((r) => r.nombre !== anterior) : RESIDUOS
  return opciones[Math.min(opciones.length - 1, Math.floor(azar() * opciones.length))]
}

export function acierta(r: Residuo, elegido: Bote, ctx: Contexto): boolean {
  return bote(r.categoria, ctx).color === elegido.color
}
