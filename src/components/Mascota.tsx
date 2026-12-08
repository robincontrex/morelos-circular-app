import { useId, type AnimationEvent } from 'react'
import type { Animo, Etapa } from '../logic/mascota'

type Pose = 'normal' | 'saludo' | 'megafono'
export type AccionBugui = 'nada' | 'come' | 'salta' | 'saluda' | 'niega'
type Props = {
  etapa?: Etapa
  animo?: Animo
  pose?: Pose
  /** Lo que trae puesto */
  accesorios?: string[]
  tam?: number
  animar?: boolean
  /** Animación de una sola vez */
  accion?: AccionBugui
  /** 0 a 100; en 70 o más pone cara de hambre */
  hambre?: number
  onAccionTermina?: () => void
}

const ACCIONES = new Set(['bugui-come-k', 'bugui-salta-k', 'bugui-niega-k', 'bugui-saluda-una-k'])

// Colores del dibujo de la campaña
const C = {
  menta1: '#E4FBF2', menta2: '#BFEFDD', menta3: '#86D9BC', contorno: '#F4FFFA',
  lima: '#B6E36A', limaOsc: '#6FAE3A', tinta: '#10241A', flor: '#E8457F', florOsc: '#B8255D', centro: '#FFE9A8',
  ojo: '#0B140E', chapa: '#F4A3B5', lengua: '#F27BA0', cinturon: '#1F6B45', hoja: '#B6E36A',
}

/** Bugui: guardián con cuerpo de botella PET, tapa lima y una bugambilia. Igual al dibujo de la campaña. */
export default function Mascota({
  etapa = 0, animo = 'feliz', pose = 'normal', accesorios = [], tam = 180, animar = true,
  accion = 'nada', hambre, onAccionTermina,
}: Props) {
  const id = useId().replace(/:/g, '')
  const g = (n: string) => `${n}-${id}`
  const cara: Animo = hambre != null && hambre >= 70 ? 'triste' : animo
  const triste = cara === 'triste'
  const tiene = (a: string) => accesorios.includes(a)
  const saluda = pose === 'saludo' || accion === 'saluda'

  const clases = ['bugui']
  if (animar) {
    clases.push('bugui-anima')
    if (accion !== 'nada') clases.push(`bugui-${accion}`)
  }

  const alTerminar = (e: AnimationEvent<SVGSVGElement>) => {
    if (ACCIONES.has(e.animationName)) onAccionTermina?.()
  }

  const formaBoca = accion === 'come' && animar ? 'come' : cara

  return (
    <svg
      viewBox="0 0 200 230"
      width={tam}
      height={(tam * 230) / 200}
      role="img"
      aria-label="Bugui, el guardián de Morelos Circular"
      className={clases.join(' ')}
      onAnimationEnd={alTerminar}
      style={{ overflow: 'visible', filter: triste ? 'saturate(0.7)' : undefined }}
    >
      <defs>
        <linearGradient id={g('cuerpo')} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={C.menta1} />
          <stop offset="55%" stopColor={C.menta2} />
          <stop offset="100%" stopColor={C.menta3} />
        </linearGradient>
        <linearGradient id={g('tapa')} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#D2F59A" />
          <stop offset="100%" stopColor={C.lima} />
        </linearGradient>
      </defs>

      <g className="bugui-todo">
        {/* sombra */}
        <ellipse data-capa="sombra" className="bugui-sombra" cx="100" cy="214" rx="50" ry="6" fill="#000" opacity="0.22" />

        {/* capa y mochila van detrás */}
        {tiene('capa') && (
          <path data-accesorio="capa" d="M50 100 Q100 84 150 100 L164 196 Q100 212 36 196 Z" fill="#D61F69" />
        )}
        {tiene('mochila') && (
          <g data-accesorio="mochila">
            <rect x="140" y="112" width="30" height="46" rx="10" fill="#E0A23C" stroke={C.tinta} strokeWidth="2.5" />
            <rect x="145" y="132" width="20" height="14" rx="4" fill="#C9862A" />
            <path d="M150 124 l10 0" stroke={C.tinta} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {/* pies */}
        <ellipse data-capa="pies" cx="78" cy="200" rx="17" ry="10" fill={`url(#${g('cuerpo')})`} stroke={C.contorno} strokeWidth="3" />
        <ellipse cx="122" cy="200" rx="17" ry="10" fill={`url(#${g('cuerpo')})`} stroke={C.contorno} strokeWidth="3" />

        {/* brazos */}
        <g data-capa="brazo-izq" className="bugui-brazo-izq">
          <path d="M52 132 Q30 120 30 100 Q30 92 38 92 Q46 94 50 106 L60 124 Z" fill={`url(#${g('cuerpo')})`} stroke={C.contorno} strokeWidth="3" strokeLinejoin="round" />
          <path d="M36 100 q2 -4 6 -2" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" fill="none" />
        </g>
        {/* el brazo de saludo queda levantado aunque no haya animación (imagen de Wrapped, movimiento reducido) */}
        <g data-capa="brazo-der" transform={saluda ? 'rotate(14 144 128)' : undefined}>
          <g className={saluda ? 'bugui-brazo-der bugui-saluda-brazo' : 'bugui-brazo-der'}>
            <path d="M148 132 Q170 120 170 100 Q170 92 162 92 Q154 94 150 106 L140 124 Z" fill={`url(#${g('cuerpo')})`} stroke={C.contorno} strokeWidth="3" strokeLinejoin="round" />
            <path d="M158 100 q4 -2 6 2" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" fill="none" />
          </g>
        </g>

        {/* cuerpo de botella */}
        <g data-capa="cuerpo" className="bugui-cuerpo">
          <rect x="80" y="74" width="40" height="12" rx="5" fill={C.menta1} stroke={C.contorno} strokeWidth="2" />
          <path
            d="M100 84 C140 84 156 104 156 140 C156 178 136 196 100 196 C64 196 44 178 44 140 C44 104 60 84 100 84 Z"
            fill={`url(#${g('cuerpo')})`} stroke={C.contorno} strokeWidth="3.5"
          />
          {[66, 83, 117, 134].map((x) => (
            <path key={x} d={`M${x} 94 Q${x + (x < 100 ? -3 : 3)} 140 ${x} 188`} stroke="#fff" strokeOpacity="0.35" strokeWidth="2" fill="none" />
          ))}
          <path d="M58 112 Q60 96 76 90" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.85" fill="none" />
          <circle cx="56" cy="124" r="3" fill="#fff" opacity="0.8" />
        </g>

        {/* cinturón con hoja */}
        <g data-capa="cinturon">
          <path d="M46 158 Q100 166 154 158 L151 180 Q100 190 49 180 Z" fill={C.cinturon} />
          <path d="M46 158 Q100 166 154 158" stroke={C.lima} strokeWidth="3" fill="none" />
          <path d="M92 179 Q94 166 108 164 Q106 178 92 179 Z" fill={C.hoja} />
          <path d="M93 178 L104 168" stroke={C.cinturon} strokeWidth="1.5" />
        </g>

        {/* paliacate y bufanda al cuello */}
        {tiene('paliacate') && (
          <g data-accesorio="paliacate">
            <path d="M74 86 Q100 96 126 86 L124 96 Q100 104 76 96 Z" fill="#2E7D4F" />
            <path d="M92 98 L100 116 L108 98 Z" fill="#2E7D4F" />
            {[84, 100, 116].map((x) => <circle key={x} cx={x} cy="93" r="1.6" fill="#fff" />)}
          </g>
        )}
        {tiene('bufanda') && (
          <g data-accesorio="bufanda">
            <path d="M70 84 Q100 98 130 84 L130 98 Q100 110 70 98 Z" fill="#2E9E44" />
            <rect x="112" y="96" width="13" height="30" rx="5" fill="#2E9E44" />
            <path d="M114 120 l9 0" stroke="#C4FF8F" strokeWidth="2" />
          </g>
        )}

        {/* chapitas */}
        <ellipse data-capa="chapitas" cx="64" cy="137" rx="10" ry="6" fill={C.chapa} opacity={triste ? 0.35 : 0.85} />
        <ellipse cx="136" cy="137" rx="10" ry="6" fill={C.chapa} opacity={triste ? 0.35 : 0.85} />

        {/* ojos */}
        <g data-capa="ojos">
          {[78, 122].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="120" rx="13" ry={triste ? 12 : 14} fill={C.ojo} />
              <circle cx={cx + 3} cy="114" r="4.5" fill="#fff" />
              <circle cx={cx - 5} cy="125" r="2" fill="#fff" opacity="0.8" />
              {triste && (
                <path d={`M${cx - 12} ${cx < 100 ? 106 : 100} L${cx + 12} ${cx < 100 ? 100 : 106}`} stroke={C.ojo} strokeWidth="3.5" strokeLinecap="round" />
              )}
            </g>
          ))}
          {/* párpados para parpadear */}
          <g data-capa="parpados" className="bugui-parpados">
            <rect x="63" y="105" width="30" height="30" rx="12" fill={C.menta2} />
            <rect x="107" y="105" width="30" height="30" rx="12" fill={C.menta2} />
          </g>
        </g>

        {/* lentes */}
        {tiene('lentes') && (
          <g data-accesorio="lentes">
            <rect x="60" y="106" width="36" height="26" rx="11" fill={C.ojo} opacity="0.88" />
            <rect x="104" y="106" width="36" height="26" rx="11" fill={C.ojo} opacity="0.88" />
            <rect x="94" y="114" width="12" height="4" rx="2" fill={C.ojo} />
            <path d="M66 112 l9 0" stroke={C.lima} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* boca */}
        <g data-capa="boca" data-forma={formaBoca} className="bugui-boca">
          {formaBoca === 'triste' ? (
            <path d="M89 146 Q100 137 111 146" stroke={C.ojo} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          ) : formaBoca === 'normal' ? (
            <path d="M90 140 Q100 147 110 140" stroke={C.ojo} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          ) : (
            <g>
              <path d="M87 136 L113 136 Q110 151 100 151 Q90 151 87 136 Z" fill={C.ojo} />
              <path d="M93 146 Q100 141 107 146 Q104 151 100 151 Q96 151 93 146 Z" fill={C.lengua} />
            </g>
          )}
        </g>

        {/* tapa, sombreros y flores: bajados para que la tapa quede sobre la cabeza como en el dibujo */}
        <g transform="translate(0 9)">
        {/* tapa inclinada */}
        <g data-capa="tapa" transform="rotate(-10 100 62)">
          <rect x="76" y="50" width="48" height="24" rx="7" fill={`url(#${g('tapa')})`} stroke={C.tinta} strokeWidth="3" />
          {[84, 92, 100, 108, 116].map((x) => (
            <line key={x} x1={x} y1="55" x2={x} y2="69" stroke={C.limaOsc} strokeWidth="2.2" strokeLinecap="round" />
          ))}
          {etapa >= 1 && <path data-capa="hoja" d="M80 52 Q66 38 58 46 Q66 56 80 52 Z" fill="#3FBF5A" />}
          {etapa >= 2 && <path data-capa="hoja" d="M90 50 Q86 32 76 32 Q78 46 90 50 Z" fill="#3FBF5A" />}
        </g>

        {/* gorro y sombrero sobre la tapa */}
        {tiene('sombrero') && (
          <g data-accesorio="sombrero" transform="rotate(-10 100 50)">
            <ellipse cx="100" cy="52" rx="44" ry="9" fill="#E8C872" stroke={C.tinta} strokeWidth="2.5" />
            <path d="M78 52 Q78 26 100 26 Q122 26 122 52 Z" fill="#E8C872" stroke={C.tinta} strokeWidth="2.5" />
            <path d="M79 46 Q100 50 121 46" stroke={C.flor} strokeWidth="4" fill="none" />
          </g>
        )}
        {tiene('gorro') && !tiene('sombrero') && (
          <g data-accesorio="gorro" transform="rotate(-10 100 50)">
            <path d="M74 52 Q100 10 126 52 Z" fill="#D61F69" stroke={C.tinta} strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="100" cy="20" r="7" fill="#FF6FA8" stroke={C.tinta} strokeWidth="2" />
          </g>
        )}

        {/* bugambilia: siempre la de la campaña; crece con la etapa */}
        <g data-capa="flor" className="bugui-flor">
          <Flor x={120} y={46} r={1} />
        </g>
        {etapa >= 3 && (
          <g data-capa="flor-extra" className="bugui-flor bugui-flor-2">
            <Flor x={74} y={50} r={0.7} />
          </g>
        )}
        {etapa >= 4 && (
          <g data-capa="flor-extra" className="bugui-flor bugui-flor-3">
            <Flor x={98} y={30} r={0.75} />
          </g>
        )}

        </g>

        {/* megáfono para Participa */}
        {pose === 'megafono' && (
          <g transform="translate(150 112) rotate(-12)">
            <path d="M0 0 L34 -16 L34 24 L0 10 Z" fill={C.lima} stroke={C.tinta} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="-8" y="-2" width="10" height="14" rx="3" fill={C.tinta} />
            <path d="M42 -14 l10 -6 M44 4 l12 0 M42 20 l10 6" stroke={C.lima} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  )
}

/** Flor de 3 pétalos como la del dibujo de la campaña */
function Flor({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      {[-90, 30, 150].map((a) => (
        <path
          key={a}
          d="M0 0 C-14 -5 -15 -23 0 -26 C15 -23 14 -5 0 0 Z"
          fill={C.flor} stroke={C.florOsc} strokeWidth="1.5"
          transform={`rotate(${a + 90})`}
        />
      ))}
      {[-90, 30, 150].map((a) => (
        <path key={`v${a}`} d="M0 -3 L0 -20" stroke="#FF8FB8" strokeWidth="1" transform={`rotate(${a + 90})`} />
      ))}
      <circle r="4.5" fill={C.centro} stroke="#E0B85A" strokeWidth="1" />
    </g>
  )
}
