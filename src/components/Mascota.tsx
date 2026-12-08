import { useId } from 'react'
import type { Animo, Etapa } from '../logic/mascota'

type Pose = 'normal' | 'saludo' | 'megafono'
type Props = { etapa?: Etapa; animo?: Animo; pose?: Pose; accesorios?: string[]; tam?: number; animar?: boolean }

/** Bugui: guardián redondo con cuerpo de botella PET translúcida y una bugambilia que crece. Diseño original. */
export default function Mascota({ etapa = 0, animo = 'feliz', pose = 'normal', accesorios = [], tam = 180, animar = true }: Props) {
  const id = useId().replace(/:/g, '')
  const g = (n: string) => `${n}-${id}`
  const triste = animo === 'triste'
  const tiene = (a: string) => accesorios.includes(a)

  return (
    <svg
      viewBox="0 0 200 230"
      width={tam}
      height={(tam * 230) / 200}
      role="img"
      aria-label="Bugui, el guardián de Morelos Circular"
      className={animar ? 'mascota-flota' : undefined}
      style={{ overflow: 'visible', filter: triste ? 'saturate(0.6)' : undefined }}
    >
      <defs>
        <radialGradient id={g('cuerpo')} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#E9FFF6" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#8EF0D0" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#1FA38A" stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={g('etiqueta')} x1="0" x2="1">
          <stop offset="0%" stopColor="#9BE06A" />
          <stop offset="55%" stopColor="#C4FF8F" />
          <stop offset="100%" stopColor="#86CC55" />
        </linearGradient>
        <linearGradient id={g('tapa')} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#D8FFB0" />
          <stop offset="100%" stopColor="#7FC24A" />
        </linearGradient>
        <radialGradient id={g('iris')} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#2B4FD6" />
          <stop offset="70%" stopColor="#0B1A5C" />
          <stop offset="100%" stopColor="#030E50" />
        </radialGradient>
        <radialGradient id={g('flor')} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FF6FA8" />
          <stop offset="100%" stopColor="#C2125B" />
        </radialGradient>
        <filter id={g('sombra')} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* sombra en el piso */}
      <ellipse cx="100" cy="222" rx="52" ry="7" fill="#000" opacity="0.3" />

      {/* capa (accesorio, detrás del cuerpo) */}
      {tiene('capa') && <path d="M52 120 Q100 100 148 120 L160 206 Q100 222 40 206 Z" fill="#D61F69" opacity="0.9" />}

      {/* pies */}
      <rect x="70" y="196" width="22" height="22" rx="10" fill={`url(#${g('cuerpo')})`} stroke="#ffffff55" />
      <rect x="108" y="196" width="22" height="22" rx="10" fill={`url(#${g('cuerpo')})`} stroke="#ffffff55" />

      {/* brazos */}
      <g>
        <ellipse cx="44" cy="146" rx="13" ry="20" transform="rotate(25 44 146)" fill={`url(#${g('cuerpo')})`} stroke="#ffffff55" />
        {pose === 'saludo' ? (
          <ellipse cx="160" cy="112" rx="13" ry="21" transform="rotate(-35 160 112)" fill={`url(#${g('cuerpo')})`} stroke="#ffffff55" className="mascota-saluda" />
        ) : (
          <ellipse cx="156" cy="146" rx="13" ry="20" transform="rotate(-25 156 146)" fill={`url(#${g('cuerpo')})`} stroke="#ffffff55" />
        )}
      </g>

      {/* cuerpo de botella */}
      <g filter={`url(#${g('sombra')})`}>
        <path d="M100 52 C150 52 168 92 168 136 C168 182 140 206 100 206 C60 206 32 182 32 136 C32 92 50 52 100 52 Z" fill={`url(#${g('cuerpo')})`} />
      </g>
      {/* costillas de la botella */}
      {[70, 86, 114, 130].map((x) => (
        <path key={x} d={`M${x} 70 Q${x + (x < 100 ? -6 : 6)} 136 ${x} 198`} stroke="#ffffff" strokeOpacity="0.18" strokeWidth="2" fill="none" />
      ))}
      {/* etiqueta como ropita */}
      <path d="M33 150 Q100 166 167 150 L164 178 Q100 194 36 178 Z" fill={`url(#${g('etiqueta')})`} />
      <path d="M92 168 q8 -12 16 0 q-8 8 -16 0z" fill="#2E9E44" />
      <text x="100" y="186" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0B140E" fontFamily="Plus Jakarta Sans, sans-serif">MORELOS</text>

      {/* brillo de plástico */}
      <path d="M56 86 Q62 68 82 62" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.75" fill="none" />
      <circle cx="52" cy="104" r="4" fill="#fff" opacity="0.7" />

      {/* bufanda */}
      {tiene('bufanda') && (
        <g>
          <path d="M52 138 Q100 152 148 138 L146 150 Q100 164 54 150 Z" fill="#2E9E44" />
          <rect x="120" y="146" width="12" height="26" rx="4" fill="#2E9E44" />
        </g>
      )}

      {/* ojos */}
      {[72, 128].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="116" rx="21" ry={triste ? 17 : 22} fill="#fff" />
          <circle cx={cx + (cx < 100 ? 2 : -2)} cy={triste ? 120 : 117} r="15" fill={`url(#${g('iris')})`} />
          <circle cx={cx - 4} cy="110" r="5.5" fill="#fff" />
          <circle cx={cx + 6} cy="122" r="2.5" fill="#fff" opacity="0.9" />
          {triste && <path d={`M${cx - 20} ${cx < 100 ? 100 : 104} L${cx + 20} ${cx < 100 ? 104 : 100}`} stroke="#0B3D33" strokeWidth="4" strokeLinecap="round" />}
        </g>
      ))}
      {/* lentes */}
      {tiene('lentes') && (
        <g>
          <rect x="48" y="102" width="46" height="30" rx="12" fill="#0B140E" opacity="0.85" />
          <rect x="106" y="102" width="46" height="30" rx="12" fill="#0B140E" opacity="0.85" />
          <rect x="92" y="112" width="16" height="5" rx="2" fill="#0B140E" />
          <path d="M56 108 l10 0" stroke="#C4FF8F" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {/* chapitas */}
      {animo !== 'triste' && (
        <>
          <ellipse cx="54" cy="142" rx="8" ry="5" fill="#FF6FA8" opacity="0.55" />
          <ellipse cx="146" cy="142" rx="8" ry="5" fill="#FF6FA8" opacity="0.55" />
        </>
      )}
      {/* boca */}
      {animo === 'feliz' ? (
        <path d="M88 140 Q100 154 112 140 Q100 146 88 140 Z" fill="#0B3D33" />
      ) : animo === 'triste' ? (
        <path d="M90 148 Q100 140 110 148" stroke="#0B3D33" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M92 142 Q100 148 108 142" stroke="#0B3D33" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      )}

      {/* taparrosca como gorrito */}
      <rect x="78" y="34" width="44" height="22" rx="6" fill={`url(#${g('tapa')})`} />
      {[84, 92, 100, 108, 116].map((x) => (
        <line key={x} x1={x} y1="37" x2={x} y2="53" stroke="#5E9A33" strokeWidth="1.5" opacity="0.6" />
      ))}
      <rect x="74" y="52" width="52" height="7" rx="3" fill="#7FC24A" />

      {/* gorro (accesorio) */}
      {tiene('gorro') && (
        <g>
          <path d="M72 40 Q100 4 128 40 Z" fill="#D61F69" />
          <circle cx="100" cy="12" r="6" fill="#FF6FA8" />
        </g>
      )}

      {/* la bugambilia crece con la etapa */}
      {etapa >= 1 && (
        <g transform="translate(100 34)">
          <path d="M0 0 Q-2 -14 2 -26" stroke="#2E9E44" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M1 -12 Q-14 -18 -18 -8 Q-8 -4 1 -12 Z" fill="#3FBF5A" />
          {etapa >= 2 && <path d="M2 -18 Q16 -26 20 -14 Q10 -10 2 -18 Z" fill="#3FBF5A" />}
          {etapa === 3 && <ellipse cx="2" cy="-30" rx="6" ry="8" fill={`url(#${g('flor')})`} />}
          {etapa === 4 &&
            [0, 120, 240].map((r) => (
              <path key={r} d="M2 -30 Q-12 -46 2 -56 Q16 -46 2 -30 Z" fill={`url(#${g('flor')})`} transform={`rotate(${r} 2 -34)`} />
            ))}
          {etapa === 4 && <circle cx="2" cy="-34" r="3.5" fill="#FFF2A8" />}
        </g>
      )}

      {/* megáfono para Participa */}
      {pose === 'megafono' && (
        <g transform="translate(150 118) rotate(-12)">
          <path d="M0 0 L34 -16 L34 24 L0 10 Z" fill="#C4FF8F" stroke="#0B140E" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="-8" y="-2" width="10" height="14" rx="3" fill="#0B140E" />
          <path d="M42 -14 l10 -6 M44 4 l12 0 M42 20 l10 6" stroke="#C4FF8F" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
