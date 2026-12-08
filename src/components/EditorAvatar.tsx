import type { Apoyo, Avatar as TAvatar, Peinado } from '../logic/preferencias'
import Avatar, { COLORES_CABELLO, NOMBRE_APOYO, TONOS_PIEL } from './Avatar'

const PEINADOS: [Peinado, string][] = [
  ['corto', 'Corto'], ['largo', 'Largo'], ['rizado', 'Rizado'], ['trenzas', 'Trenzas'], ['rapado', 'Rapado'], ['velo', 'Velo / pañoleta'],
]
const APOYOS = Object.keys(NOMBRE_APOYO) as Apoyo[]

export default function EditorAvatar({ avatar, onCambio }: { avatar: TAvatar; onCambio: (a: TAvatar) => void }) {
  const cambia = (parcial: Partial<TAvatar>) => onCambio({ ...avatar, ...parcial })
  return (
    <div className="editor-avatar">
      <div style={{ textAlign: 'center' }}><Avatar avatar={avatar} tam={128} /></div>

      <fieldset>
        <legend>Tono de piel</legend>
        <div className="fila envolver">
          {TONOS_PIEL.map((c, i) => (
            <button key={c} type="button" className={'muestra' + (avatar.piel === i ? ' activo' : '')} style={{ background: c }}
              aria-label={`Tono de piel ${i + 1} de ${TONOS_PIEL.length}`} aria-pressed={avatar.piel === i} onClick={() => cambia({ piel: i })} />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Cabello</legend>
        <div className="fila envolver">
          {PEINADOS.map(([id, t]) => (
            <button key={id} type="button" className={'chip' + (avatar.peinado === id ? ' activo' : '')} aria-pressed={avatar.peinado === id} onClick={() => cambia({ peinado: id })}>{t}</button>
          ))}
        </div>
        {avatar.peinado !== 'velo' && (
          <div className="fila envolver" style={{ marginTop: 8 }}>
            {COLORES_CABELLO.map((c, i) => (
              <button key={c} type="button" className={'muestra' + (avatar.colorCabello === i ? ' activo' : '')} style={{ background: c }}
                aria-label={`Color de cabello ${i + 1} de ${COLORES_CABELLO.length}`} aria-pressed={avatar.colorCabello === i} onClick={() => cambia({ colorCabello: i })} />
            ))}
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend>Accesorios</legend>
        <div className="fila envolver">
          <button type="button" className={'chip' + (avatar.lentes ? ' activo' : '')} aria-pressed={avatar.lentes} onClick={() => cambia({ lentes: !avatar.lentes })}>👓 Lentes</button>
          <button type="button" className={'chip' + (avatar.auditivo ? ' activo' : '')} aria-pressed={avatar.auditivo} onClick={() => cambia({ auditivo: !avatar.auditivo })}>🦻 Aparato auditivo</button>
        </div>
      </fieldset>

      <fieldset>
        <legend>Apoyo para moverte</legend>
        <div className="fila envolver">
          {APOYOS.map((a) => (
            <button key={a} type="button" className={'chip' + (avatar.apoyo === a ? ' activo' : '')} aria-pressed={avatar.apoyo === a} onClick={() => cambia({ apoyo: a })}>{NOMBRE_APOYO[a]}</button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
