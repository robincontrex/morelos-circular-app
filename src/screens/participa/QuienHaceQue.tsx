import { PorConfirmar } from '../../components/Comunes'
import EditorColonia from '../../components/EditorColonia'
import { INSTITUCIONES } from '../../data/instituciones'
import { usePreferencias } from '../../lib/preferencias'
import { ayudantiaDe } from '../../logic/ayudantias'
import { telefonoMunicipio } from '../../logic/geo'
import { PROPAEM } from '../../logic/rutaReporte'
import Programas from '../recicla/Programas'

const sinEspacios = (t: string) => t.replace(/\s/g, '')

function TuColonia() {
  const { colonia, setColonia } = usePreferencias()
  if (!colonia)
    return (
      <div className="vidrio tarjeta">
        <b>¿En qué colonia estás?</b>
        <p className="chico suave">Con tu colonia te decimos a quién acudir primero.</p>
        <EditorColonia valor={null} onCambio={setColonia} />
      </div>
    )
  const ayu = ayudantiaDe(colonia.municipio, colonia.colonia)
  const tel = telefonoMunicipio(colonia.municipio)
  const esCuerna = /cuernavaca/i.test(colonia.municipio)
  return (
    <section className="vidrio tarjeta menta" aria-labelledby="tu-colonia">
      <div className="etiqueta">Tu colonia</div>
      <h3 id="tu-colonia" style={{ margin: '2px 0 10px' }}>{[colonia.colonia || 'Sin colonia', colonia.municipio].join(', ')}</h3>

      <p style={{ margin: '0 0 6px' }}><b>1. Primero, tu ayudantía</b></p>
      {ayu ? (
        <p className="chico" style={{ marginTop: 0 }}>
          Tu colonia es parte del poblado de <b>{ayu.poblado}</b>, que tiene Ayudante Municipal electo (periodo 2025-2027).
          Acude a la ayudantía del poblado para entregar una petición firmada por vecinos.
          <span className="suave" style={{ display: 'block' }}>Fuente: {ayu.fuente}.</span>
        </p>
      ) : esCuerna ? (
        <p className="chico" style={{ marginTop: 0 }}>
          Tu colonia no aparece entre los poblados que eligen ayudante en Cuernavaca. Ve directo al Ayuntamiento:
          oficialía de partes en Motolinía 2, Centro (lunes a viernes, 8:00 a 16:00).
        </p>
      ) : (
        <p className="chico" style={{ marginTop: 0 }}>Pregunta en tu colonia si hay ayudante o delegado municipal. Si no, ve directo al Ayuntamiento de {colonia.municipio}.</p>
      )}

      <p style={{ margin: '10px 0 6px' }}><b>2. Si es basura en la calle: tu Ayuntamiento</b></p>
      {tel?.telefono ? (
        <a className="boton chico" href={`tel:${sinEspacios(tel.telefono)}`}>📞 {colonia.municipio}: {tel.telefono}</a>
      ) : (
        <p className="chico" style={{ marginTop: 0 }}>Aún no tenemos el teléfono verificado de {colonia.municipio}. <PorConfirmar /></p>
      )}

      <p style={{ margin: '10px 0 6px' }}><b>3. Si no responden o es en una barranca: PROPAEM</b></p>
      <div className="fila envolver">
        <a className="boton chico" href={`tel:${sinEspacios(PROPAEM.telefono)}`}>📞 {PROPAEM.telefono}</a>
        <a className="boton chico secundario" href={`mailto:${PROPAEM.correo}`}>✉️ Correo</a>
      </div>
      <button className="chip" style={{ marginTop: 10 }} onClick={() => setColonia(null)}>Cambiar colonia</button>
    </section>
  )
}

export default function QuienHaceQue() {
  return (
    <div>
      <TuColonia />
      <p className="suave chico">Todas las instituciones, de la más cercana a la más lejana:</p>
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
