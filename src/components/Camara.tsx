import { useEffect, useRef, useState } from 'react'
import { capturar, MENSAJE_CAMARA, pedirCamara, type MotivoCamara } from '../lib/camara'

type Props = { onFoto: (b: Blob) => void; onCerrar?: () => void; texto?: string }

/** Cámara en vivo, sin galería: la foto se toma en el momento. */
export default function Camara({ onFoto, onCerrar, texto = 'Toma la foto' }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<MotivoCamara | null>(null)
  const [listo, setListo] = useState(false)
  const flujo = useRef<MediaStream | null>(null)

  const abrir = async () => {
    setError(null)
    const r = await pedirCamara()
    if (!r.ok) return setError(r.motivo)
    flujo.current = r.stream
    if (video.current) {
      video.current.srcObject = r.stream
      await video.current.play().catch(() => {})
      setListo(true)
    }
  }

  useEffect(() => {
    abrir()
    return () => flujo.current?.getTracks().forEach((t) => t.stop())
  }, [])

  const disparar = async () => {
    if (!video.current) return
    const b = await capturar(video.current)
    flujo.current?.getTracks().forEach((t) => t.stop())
    onFoto(b)
  }

  return (
    <div className="vidrio tarjeta" style={{ padding: 10 }}>
      {error ? (
        <div style={{ padding: 8 }}>
          <p className="aviso">{MENSAJE_CAMARA[error]}</p>
          <div className="fila" style={{ marginTop: 10 }}>
            <button className="boton" onClick={abrir}>Reintentar</button>
            {onCerrar && <button className="boton secundario" onClick={onCerrar}>Cancelar</button>}
          </div>
        </div>
      ) : (
        <>
          <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', background: '#000', aspectRatio: '3 / 4' }}>
            <video ref={video} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {!listo && <p className="suave" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0 }}>Abriendo cámara…</p>}
          </div>
          <div className="fila" style={{ marginTop: 10 }}>
            {onCerrar && <button className="boton secundario" onClick={onCerrar}>Cancelar</button>}
            <button className="boton" onClick={disparar} disabled={!listo}>📸 {texto}</button>
          </div>
        </>
      )}
    </div>
  )
}
