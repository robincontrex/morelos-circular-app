import { jsPDF } from 'jspdf'
import { guiaPara } from '../../data/guias'

export type DatosPropuesta = { titulo: string; descripcion: string; categoria: string; municipio: string | null; colonia: string | null }
export type FirmaOficio = { nombre: string | null; firma_png: string | null }
export type OpcionesOficio = { reservaIdentidad: boolean; contacto: string; nombreEntrega: string }

function fechaLarga(d: Date) {
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Párrafos del oficio, en orden. Se separa del PDF para poder probarlo. */
export function construirOficio(p: DatosPropuesta, firmas: FirmaOficio[], total: number, resumen: string, o: OpcionesOficio, hoy = new Date()): string[] {
  const g = guiaPara(p.categoria)
  const lugar = [p.colonia, p.municipio].filter(Boolean).join(', ') || 'Morelos'
  const conNombre = firmas.filter((f) => f.nombre)
  const t = [
    `${p.municipio || 'Cuernavaca'}, Morelos, a ${fechaLarga(hoy)}`,
    `${g.autoridad.split(';')[0]}\nP R E S E N T E`,
    `Asunto: ${p.titulo}`,
    `Por medio del presente, vecinas y vecinos de ${lugar} solicitamos de manera respetuosa lo siguiente: ${p.descripcion}`,
    resumen ? `Como evidencia, hemos documentado con fotografías fechadas y ubicadas: ${resumen}.` : '',
    `Esta solicitud cuenta con el respaldo de ${total} vecinos verificados de la zona, cuya cuenta y ubicación al firmar fueron confirmadas por la aplicación Morelos Circular.`,
    'Con fundamento en el artículo 8 de la Constitución Política de los Estados Unidos Mexicanos, que reconoce el derecho de petición, solicitamos una respuesta por escrito en un plazo breve.',
    o.reservaIdentidad
      ? 'Asimismo, con fundamento en el artículo 190 de la Ley General del Equilibrio Ecológico y la Protección al Ambiente, solicitamos que se guarde en reserva la identidad de quienes presentan y respaldan esta petición.'
      : '',
    `Para cualquier notificación, el medio de contacto es: ${o.contacto}.`,
    `Atentamente,\n\n\n______________________________\n${o.nombreEntrega}\nEn representación de las y los vecinos firmantes`,
  ]
  if (conNombre.length) t.push(`ANEXO. Vecinos que aceptaron aparecer con su nombre (${conNombre.length} de ${total}):\n` + conNombre.map((f, i) => `${i + 1}. ${f.nombre}`).join('\n'))
  return t.filter(Boolean)
}

export function generarOficio(p: DatosPropuesta, firmas: FirmaOficio[], total: number, resumen: string, o: OpcionesOficio): Blob {
  const doc = new jsPDF({ unit: 'mm', format: 'letter' })
  const margen = 25, ancho = 216 - margen * 2
  let y = 25
  const parrafos = construirOficio(p, firmas, total, resumen, o)
  parrafos.forEach((par, i) => {
    const anexo = par.startsWith('ANEXO')
    if (anexo) { doc.addPage(); y = 25 }
    doc.setFont('helvetica', i === 2 || anexo ? 'bold' : 'normal').setFontSize(11)
    const lineas = doc.splitTextToSize(par, ancho) as string[]
    if (y + lineas.length * 5.5 > 260) { doc.addPage(); y = 25 }
    doc.text(lineas, i === 0 ? 216 - margen : margen, y, { align: i === 0 ? 'right' : 'left' })
    y += lineas.length * 5.5 + 5
  })
  // Firmas de quienes aceptaron aparecer
  firmas.filter((f) => f.nombre && f.firma_png).forEach((f) => {
    if (y > 240) { doc.addPage(); y = 25 }
    try { doc.addImage(f.firma_png!, 'PNG', margen, y, 50, 18) } catch { /* firma ilegible: queda el nombre */ }
    doc.setFontSize(9).text(f.nombre!, margen + 55, y + 12)
    y += 22
  })
  doc.setFontSize(8).setTextColor(120).text('Generado con Morelos Circular · Equipo 5 FCAeI UAEM', margen, 272)
  return doc.output('blob')
}
