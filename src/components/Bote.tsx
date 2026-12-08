/** Bote de basura dibujado, del color de su categoría. */
export default function Bote({ hex, tam = 56, titulo }: { hex: string; tam?: number; titulo?: string }) {
  const blanco = hex.toLowerCase() === '#ffffff' || hex.toLowerCase() === '#fff'
  const borde = blanco ? '#cfc8cc' : 'rgba(0,0,0,.18)'
  return (
    <svg viewBox="0 0 64 76" width={tam} height={(tam * 76) / 64} role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true} className="bote">
      <ellipse cx="32" cy="72" rx="20" ry="3.5" fill="rgba(31,26,29,.12)" />
      <path d="M25 6h14a3 3 0 0 1 3 3v3H22V9a3 3 0 0 1 3-3z" fill={hex} stroke={borde} strokeWidth="1.5" />
      <g className="bote-tapa">
        <rect x="6" y="12" width="52" height="10" rx="5" fill={hex} stroke={borde} strokeWidth="1.5" />
        <rect x="6" y="12" width="52" height="10" rx="5" fill="rgba(0,0,0,.12)" />
      </g>
      <path d="M10 24h44l-4.2 42.5A4 4 0 0 1 45.8 70H18.2a4 4 0 0 1-4-3.5z" fill={hex} stroke={borde} strokeWidth="1.5" />
      <path d="M22 30v32M32 30v32M42 30v32" stroke={blanco ? '#e3dee1' : 'rgba(255,255,255,.28)'} strokeWidth="3" strokeLinecap="round" />
      <path d="M14 24h36" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
