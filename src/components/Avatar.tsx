import type { Avatar as TAvatar } from '../logic/preferencias'

export const TONOS_PIEL = ['#F6D9C6', '#EBBE9A', '#CF9A6E', '#A9714D', '#7A4B31', '#4E3022']
export const COLORES_CABELLO = ['#1E1B18', '#5B3A22', '#A66A30', '#DDB86E', '#A3A3A3']
export const NOMBRE_APOYO: Record<TAvatar['apoyo'], string> = {
  ninguno: 'Ninguno', silla: 'Silla de ruedas', baston: 'Bastón', muletas: 'Muletas', protesis: 'Prótesis',
}
const EMOJI_APOYO: Record<TAvatar['apoyo'], string> = { ninguno: '', silla: '🦽', baston: '🦯', muletas: '🩼', protesis: '🦿' }

export function describirAvatar(a: TAvatar): string {
  const partes = [`Avatar con cabello ${a.peinado === 'velo' ? 'cubierto con velo' : a.peinado}`]
  if (a.lentes) partes.push('lentes')
  if (a.auditivo) partes.push('aparato auditivo')
  if (a.apoyo !== 'ninguno') partes.push(NOMBRE_APOYO[a.apoyo].toLowerCase())
  return partes.join(', ')
}

/** Avatar inclusivo dibujado en SVG: tono de piel, peinado, lentes, aparato auditivo y apoyo de movilidad. */
export default function Avatar({ avatar, tam = 96 }: { avatar: TAvatar; tam?: number }) {
  const piel = TONOS_PIEL[avatar.piel] ?? TONOS_PIEL[2]
  const pelo = COLORES_CABELLO[avatar.colorCabello] ?? COLORES_CABELLO[0]
  const p = avatar.peinado
  return (
    <svg width={tam} height={tam} viewBox="0 0 120 120" role="img" aria-label={describirAvatar(avatar)}>
      <circle cx="60" cy="60" r="60" fill="#d6ecaa" />
      {/* cabello largo y trenzas van detrás */}
      {p === 'largo' && <path d="M32 52 Q32 22 60 22 Q88 22 88 52 L92 96 L28 96 Z" fill={pelo} />}
      {p === 'trenzas' && (
        <g fill={pelo}>
          {[64, 74, 84, 94].map((y) => <circle key={'i' + y} cx="34" cy={y} r="6" />)}
          {[64, 74, 84, 94].map((y) => <circle key={'d' + y} cx="86" cy={y} r="6" />)}
        </g>
      )}
      {p === 'velo' && <path d="M30 58 Q30 20 60 20 Q90 20 90 58 L96 112 L24 112 Z" fill="#7d5ba6" />}
      {/* cuerpo */}
      <path d="M22 120 Q24 88 60 86 Q96 88 98 120 Z" fill="#141414" />
      <rect x="52" y="70" width="16" height="18" rx="6" fill={piel} />
      {/* cabeza */}
      <ellipse cx="36" cy="56" rx="5" ry="7" fill={piel} />
      <ellipse cx="84" cy="56" rx="5" ry="7" fill={piel} />
      <circle cx="60" cy="54" r="24" fill={piel} />
      {p === 'velo' && <path d="M36 50 Q36 28 60 28 Q84 28 84 50 Q84 36 60 34 Q36 36 36 50 Z" fill="#7d5ba6" />}
      {(p === 'corto' || p === 'largo' || p === 'trenzas') && <path d="M35 52 Q34 28 60 28 Q86 28 85 52 Q80 38 60 38 Q42 38 35 52 Z" fill={pelo} />}
      {p === 'rizado' && (
        <g fill={pelo}>
          {[[40, 40], [48, 32], [58, 29], [68, 30], [77, 35], [83, 44], [37, 49], [84, 52]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="8" />)}
        </g>
      )}
      {p === 'rapado' && <path d="M36 50 Q36 30 60 30 Q84 30 84 50 Q78 38 60 38 Q42 38 36 50 Z" fill={pelo} opacity="0.45" />}
      {/* cara */}
      <circle cx="51" cy="56" r="2.6" fill="#141414" />
      <circle cx="69" cy="56" r="2.6" fill="#141414" />
      <path d="M52 65 Q60 71 68 65" stroke="#141414" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {avatar.lentes && (
        <g stroke="#141414" strokeWidth="2.2" fill="none">
          <circle cx="51" cy="56" r="7" /><circle cx="69" cy="56" r="7" /><path d="M58 56 H62 M44 55 L37 53 M76 55 L83 53" />
        </g>
      )}
      {avatar.auditivo && <path d="M86 50 q6 2 4 10 q-1 4 -5 3" stroke="#d61f69" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {avatar.apoyo !== 'ninguno' && (
        <g>
          <circle cx="98" cy="98" r="18" fill="#fff" stroke="#141414" strokeWidth="2" />
          <text x="98" y="105" textAnchor="middle" fontSize="20" aria-hidden="true">{EMOJI_APOYO[avatar.apoyo]}</text>
        </g>
      )}
    </svg>
  )
}
