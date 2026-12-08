import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import Camara from '../../components/Camara'
import { Encabezado, PorConfirmar } from '../../components/Comunes'
import BotonLeer from '../../components/BotonLeer'
import Mascota from '../../components/Mascota'
import BuguiVivo from '../../components/BuguiVivo'
import Bote from '../../components/Bote'
import { DESTINO, type Residuo } from '../../data/residuos'
import { useSesion } from '../../lib/auth'
import { iaClasificar } from '../../lib/supabase'
import { bote, buscarResiduo, clasificarConRespaldo, type Categoria } from '../../logic/clasificar'
import { enCampusUAEM, obtenerUbicacion } from '../../logic/geo'
import { CONSEJOS } from '../../logic/mascota'

const EJEMPLOS: Record<string, string> = {
  organico: 'Cáscaras, restos de fruta y verdura, hojas.',
  papel: 'Hojas, cuadernos, cajas de cartón limpias y secas.',
  valorizable: 'Vidrio, aluminio, latas y plásticos 2 y 4.',
  pet: 'Botellas de plástico PET vacías y aplastadas.',
  no_valorizable: 'Servilletas, envolturas, unicel y lo que no se recicla.',
}
const CINCO: Categoria[] = ['organico', 'papel', 'valorizable', 'pet', 'no_valorizable']

type Resultado = { titulo: string; categoria: Categoria; consejo?: string; fuente: 'catalogo' | 'ia' }

export default function DondeVa() {
  const { perfil, usuario } = useSesion()
  const [texto, setTexto] = useState('')
  const [camara, setCamara] = useState(false)
  const [foto, setFoto] = useState<string | null>(null)
  const [pensando, setPensando] = useState(false)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [noReconocido, setNoReconocido] = useState<string | null>(null)
  const [enCampus, setEnCampus] = useState(false)
  const [modoUAEM, setModoUAEM] = useState<boolean | null>(null)
  const [boteVisto, setBoteVisto] = useState<Categoria>('pet')

  useEffect(() => {
    obtenerUbicacion(6000).then((u) => u.ok && setEnCampus(enCampusUAEM(u.coord)))
  }, [])

  const uaem = modoUAEM ?? (!!perfil?.es_uaem || enCampus)
  const sugerencias = useMemo(() => buscarResiduo(texto).slice(0, 6), [texto])

  const elegir = (r: Residuo) => {
    setResultado({ titulo: r.nombre, categoria: r.categoria, consejo: r.consejo, fuente: 'catalogo' })
    setNoReconocido(null)
    setTexto('')
  }

  const conFoto = async (b: Blob) => {
    setCamara(false)
    setFoto(URL.createObjectURL(b))
    setPensando(true)
    setResultado(null)
    setNoReconocido(null)
    const r = await clasificarConRespaldo(b, { uaem }, iaClasificar)
    setPensando(false)
    if (r.fuente === 'catalogo' && r.residuo) setResultado({ titulo: r.residuo.nombre, categoria: r.residuo.categoria, consejo: r.residuo.consejo, fuente: 'catalogo' })
    else if (r.fuente === 'ia' && r.categoria) setResultado({ titulo: r.objeto ?? 'Objeto', categoria: r.categoria, fuente: 'ia' })
    else setNoReconocido(r.objeto ?? '')
  }

  const b = resultado ? bote(resultado.categoria, { uaem }) : null

  return (
    <main className="pantalla">
      <Encabezado etiqueta="Aprende" titulo="¿Dónde va" resaltado="esto?" />

      <div className="pestanas vidrio">
        <button className={uaem ? 'activo' : ''} onClick={() => setModoUAEM(true)}>En la UAEM</button>
        <button className={!uaem ? 'activo' : ''} onClick={() => setModoUAEM(false)}>En casa / calle</button>
      </div>

      <div className="vidrio tarjeta">
        <input className="campo" placeholder="Escribe qué quieres tirar: vaso de café, pila…" value={texto} onChange={(e) => setTexto(e.target.value)} />
        {sugerencias.length > 0 && (
          <div style={{ marginTop: 8 }}>
            {sugerencias.map((r) => (
              <button key={r.nombre} className="lista-item" style={{ width: '100%', background: 'none', border: 0, textAlign: 'left', cursor: 'pointer' }} onClick={() => elegir(r)}>
                <span className="punto-color" style={{ width: 22, height: 22, background: bote(r.categoria, { uaem }).hex }} />
                <span>{r.nombre}</span>
              </button>
            ))}
          </div>
        )}
        {texto.trim().length > 2 && sugerencias.length === 0 && <p className="suave chico">No lo encontré. Prueba con otra palabra o tómale foto.</p>}
        <div style={{ height: 10 }} />
        {!camara && usuario && <button className="boton" onClick={() => setCamara(true)}>Tomarle foto</button>}
        {!camara && !usuario && <Link className="boton secundario" to="/perfil">Para usar la foto, entra con tu cuenta</Link>}
      </div>

      {camara && <Camara onFoto={conFoto} onCerrar={() => setCamara(false)} texto="Identificar" />}

      {pensando && (
        <div className="vidrio tarjeta" style={{ textAlign: 'center' }}>
          <Mascota tam={90} pose="normal" accion="salta" />
          <p className="suave">Bugui está revisando tu foto…</p>
        </div>
      )}

      {noReconocido !== null && (
        <div className="vidrio tarjeta">
          {foto && <img src={foto} alt="Tu foto" className="foto" style={{ maxHeight: 200, marginBottom: 10 }} />}
          <p className="aviso">No lo reconocí{noReconocido ? ` (parece "${noReconocido}")` : ''}. Búscalo escribiendo arriba, o revisa tu conexión.</p>
        </div>
      )}

      {resultado && b && (
        <div className="vidrio tarjeta" role="status">
          {foto && <img src={foto} alt="Tu foto" className="foto" style={{ maxHeight: 220, marginBottom: 12 }} />}
          <div className="fila">
            <span className="bote-resultado" key={resultado.titulo}><Bote hex={b.hex} tam={64} /></span>
            <div>
              <div className="suave chico">{resultado.titulo}</div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{b.nombre}</div>
              {b.porConfirmar && <PorConfirmar texto="Confirma la separación de tu municipio" />}
            </div>
          </div>
          {resultado.consejo && <p style={{ marginBottom: 0 }}>{resultado.consejo}</p>}
          <div className="separador" />
          <div className="etiqueta">¿A dónde va después?</div>
          <p className="suave" style={{ marginBottom: 0 }}>{DESTINO[resultado.categoria]}</p>
          <div style={{ marginTop: 8 }}><BotonLeer texto={`${resultado.titulo}: ${b.nombre}. ${resultado.consejo ?? ''} ${DESTINO[resultado.categoria]}`} /></div>
          {resultado.fuente === 'ia' && <p className="suave chico">Lo identificó la inteligencia artificial; si no es correcto, búscalo escribiendo.</p>}
        </div>
      )}

      {!resultado && !pensando && noReconocido === null && (
        <div className="vidrio tarjeta fila">
          <BuguiVivo tam={80} />
          <p className="chico" style={{ margin: 0 }}>{CONSEJOS[new Date().getDay() % CONSEJOS.length]}</p>
        </div>
      )}

      <div className="vidrio tarjeta">
        <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Los 5 botes de la UAEM</h2>
        <p className="suave chico" style={{ margin: '2px 0 0' }}>Toca un bote para ver qué va ahí.</p>
        <div className="botes">
          {CINCO.map((c) => {
            const x = bote(c, { uaem: true })
            const [color, que] = x.nombre.replace('Bote ', '').split(' · ')
            return (
              <button type="button" key={c} className={'bote-op' + (boteVisto === c ? ' activo' : '')} aria-pressed={boteVisto === c} onClick={() => setBoteVisto(c)}>
                <Bote hex={x.hex} tam={50} />
                <span style={{ textTransform: 'capitalize' }}>{color}</span>
                <span className="suave" style={{ fontWeight: 500, fontSize: 10.5 }}>{que}</span>
              </button>
            )
          })}
        </div>
        <div className="bote-detalle" role="status"><b>{bote(boteVisto, { uaem: true }).nombre}:</b> {EJEMPLOS[boteVisto]}</div>
        <p className="suave chico" style={{ marginBottom: 0 }}>Fuente: Coordinación de Desarrollo Sustentable de la UAEM (circular de 2022).</p>
      </div>
    </main>
  )
}
