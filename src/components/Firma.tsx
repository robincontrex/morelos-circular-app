import { useEffect, useRef, useState } from 'react'

/** Firma con el dedo. onCambio recibe un PNG (data URL) o null si está vacía. */
export default function Firma({ onCambio }: { onCambio: (png: string | null) => void }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const dibujando = useRef(false)
  const [vacia, setVacia] = useState(true)

  useEffect(() => {
    const c = lienzo.current!
    const escala = window.devicePixelRatio || 1
    c.width = c.clientWidth * escala; c.height = c.clientHeight * escala
    const ctx = c.getContext('2d')!
    ctx.scale(escala, escala); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b140e'
  }, [])

  const punto = (e: React.PointerEvent) => {
    const r = lienzo.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  const bajar = (e: React.PointerEvent) => {
    dibujando.current = true
    lienzo.current!.setPointerCapture(e.pointerId)
    const ctx = lienzo.current!.getContext('2d')!
    ctx.beginPath(); ctx.moveTo(...punto(e))
  }
  const mover = (e: React.PointerEvent) => {
    if (!dibujando.current) return
    const ctx = lienzo.current!.getContext('2d')!
    ctx.lineTo(...punto(e)); ctx.stroke()
    if (vacia) setVacia(false)
  }
  const subir = () => {
    if (!dibujando.current) return
    dibujando.current = false
    onCambio(vacia ? null : lienzo.current!.toDataURL('image/png'))
  }
  const borrar = () => {
    const c = lienzo.current!
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height)
    setVacia(true); onCambio(null)
  }

  return (
    <div>
      <canvas ref={lienzo} onPointerDown={bajar} onPointerMove={mover} onPointerUp={subir} onPointerLeave={subir}
        style={{ width: '100%', height: 150, background: 'var(--bg)', borderRadius: 20, touchAction: 'none', display: 'block' }} />
      <div className="fila" style={{ justifyContent: 'space-between', marginTop: 6 }}>
        <span className="chico suave">{vacia ? 'Firma con tu dedo en el recuadro' : 'Firma lista'}</span>
        <button className="chip" onClick={borrar}>Borrar</button>
      </div>
    </div>
  )
}
