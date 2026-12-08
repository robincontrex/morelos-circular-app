const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const OFFSET_MORELOS_MS = 6 * 3600 * 1000 // UTC-6 todo el año (sin horario de verano desde 2022)

type Cerca = { tipo: string; distancia: number }

/** "18 registros en 6 semanas, sobre todo martes y jueves, a 80 m de un kínder" */
export function resumenEvidencia(registros: { creado: string }[], cercanos: Cerca[]): string {
  const ts = registros.map((r) => new Date(r.creado).getTime() - OFFSET_MORELOS_MS).filter((t) => !Number.isNaN(t))
  if (ts.length === 0) return 'Aún no hay registros de evidencia.'

  const dias = (Math.max(...ts) - Math.min(...ts)) / 86400000 + 1
  const semanas = Math.max(1, Math.ceil(dias / 7))
  const partes = [`${ts.length} ${ts.length === 1 ? 'registro' : 'registros'} en ${semanas} ${semanas === 1 ? 'semana' : 'semanas'}`]

  if (ts.length >= 4) {
    const conteo = new Array(7).fill(0)
    ts.forEach((t) => conteo[new Date(t).getUTCDay()]++)
    const orden = conteo.map((n, d) => ({ n, d })).filter((x) => x.n >= 2).sort((a, b) => b.n - a.n)
    const elegidos = orden[0] && orden[0].n / ts.length >= 0.6 ? [orden[0]]
      : orden.length >= 2 && (orden[0].n + orden[1].n) / ts.length >= 0.6 ? orden.slice(0, 2) : []
    if (elegidos.length) partes.push(`sobre todo ${elegidos.sort((a, b) => a.d - b.d).map((x) => DIAS[x.d]).join(' y ')}`)
  }

  const escuela = cercanos.filter((c) => (c.tipo === 'kinder' || c.tipo === 'escuela') && c.distancia <= 150)
    .sort((a, b) => a.distancia - b.distancia)[0]
  if (escuela) partes.push(`a ${Math.round(escuela.distancia)} m de ${escuela.tipo === 'kinder' ? 'un kínder' : 'una escuela'}`)

  return partes.join(', ')
}
