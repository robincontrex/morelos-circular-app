import { PorConfirmar } from '../../components/Comunes'
import { INSTITUCIONES } from '../../data/instituciones'
import Programas from '../recicla/Programas'

export default function QuienHaceQue() {
  return (
    <div>
      <p className="suave chico">Antes de quejarte, sabe a quién le toca. Empieza por lo más cercano: tu ayudantía.</p>
      {INSTITUCIONES.map((i) => (
        <details className="vidrio tarjeta" key={i.nombre} style={{ marginBottom: 10 }}>
          <summary style={{ cursor: 'pointer' }}>
            <span className="chip" style={{ marginRight: 8 }}>{i.nivel}</span><b>{i.nombre}</b>
            {i.por_confirmar && <> <PorConfirmar /></>}
          </summary>
          <p><b>Qué hace:</b> {i.que_hace}</p>
          <p><b>Cuándo acudir:</b> {i.cuando_acudir}</p>
          <p><b>Contacto:</b> {i.contacto}</p>
          <p className="chico suave">Fuente: {i.fuente}</p>
        </details>
      ))}
      <h3>Programas a los que te puedes sumar</h3>
      <Programas />
    </div>
  )
}
