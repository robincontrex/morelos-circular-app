import { PorConfirmar } from '../../components/Comunes'
import { PROGRAMAS } from '../../data/programas'

export default function Programas() {
  return (
    <div>
      <p className="suave chico">Programas de gobierno y de la UAEM que ya existen. Así sabes quién hace qué y cómo sumarte.</p>
      {PROGRAMAS.map((p) => (
        <div className="vidrio tarjeta" key={p.nombre} style={{ marginBottom: 10 }}>
          <div className="fila" style={{ justifyContent: 'space-between' }}>
            <b>{p.nombre}</b><span className="chip">{p.ods}</span>
          </div>
          <div className="etiqueta" style={{ marginTop: 4 }}>{p.institucion}</div>
          <p style={{ margin: '8px 0' }}>{p.descripcion}</p>
          <div className="chico"><b>Cómo participar:</b> {p.como_participar}</div>
          {p.por_confirmar && <div style={{ marginTop: 6 }}><PorConfirmar texto="Fechas por confirmar" /></div>}
        </div>
      ))}
    </div>
  )
}
