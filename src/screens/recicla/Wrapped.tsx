import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import Mascota from '../../components/Mascota'
import { useSesion } from '../../lib/auth'
import { useTotales } from '../../lib/datos'
import { etapaMascota } from '../../logic/mascota'
import { equivalencias, insigniasDe } from '../../logic/puntos'

export default function Wrapped({ onCerrar }: { onCerrar: () => void }) {
  const { perfil } = useSesion()
  const { totales } = useTotales()
  const tarjeta = useRef<HTMLDivElement>(null)
  const [estado, setEstado] = useState<string | null>(null)
  const eq = equivalencias(totales.kilos)
  const insignias = insigniasDe(totales.kilos, totales.reportes, totales.firmas)

  async function compartir() {
    if (!tarjeta.current) return
    setEstado('Preparando imagen…')
    try {
      // 360×640 × 3 = 1080×1920, formato de historia
      const url = await toPng(tarjeta.current, { pixelRatio: 3, cacheBust: true })
      const blob = await (await fetch(url)).blob()
      const archivo = new File([blob], 'mi-morelos-circular.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo], title: 'Mi Morelos Circular', text: 'Así va mi reciclaje en Morelos ♻️' })
        setEstado(null)
      } else {
        const a = document.createElement('a'); a.href = url; a.download = archivo.name; a.click()
        setEstado('Imagen descargada. Súbela a tus historias.')
      }
    } catch (e) {
      setEstado((e as Error).name === 'AbortError' ? null : 'No se pudo crear la imagen. Toma captura de pantalla de la tarjeta.')
    }
  }

  return (
    <div>
      <div ref={tarjeta} className="wrapped">
        <div className="etiqueta" style={{ color: '#0b140e' }}>Mi Morelos Circular · {new Date().getFullYear()}</div>
        <h2>{perfil?.nombre?.split(' ')[0] || 'Yo'} ya separa su basura</h2>
        <Mascota etapa={etapaMascota(totales.kilos)} animo="feliz" pose="saludo" accesorios={perfil?.accesorios ?? []} tam={170} animar={false} />
        <div className="wrapped-dato"><b>{totales.kilos.toFixed(1)} kg</b> reciclados</div>
        <div className="wrapped-dato"><b>{eq.botellas}</b> botellas PET que no llegaron a una barranca</div>
        <div className="wrapped-dato"><b>{totales.reportes}</b> reportes · <b>{totales.firmas}</b> firmas vecinales</div>
        {insignias.length > 0 && <div className="wrapped-insignias">{insignias.map((i) => i.icono).join(' ')}</div>}
        <div className="chico" style={{ marginTop: 'auto' }}>Descarga Morelos Circular · Equipo 5 FCAeI UAEM</div>
      </div>
      <div className="fila" style={{ marginTop: 12 }}>
        <button className="boton secundario" onClick={onCerrar}>Volver</button>
        <button className="boton" onClick={compartir}>Compartir</button>
      </div>
      {estado && <p className="aviso">{estado}</p>}
    </div>
  )
}
