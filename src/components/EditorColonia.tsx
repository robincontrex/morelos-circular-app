import { useState } from 'react'
import { TELEFONOS } from '../data/telefonos'
import { municipioYColonia } from '../lib/geo-api'
import { MENSAJE_UBICACION, obtenerUbicacion } from '../logic/geo'
import type { MiColonia } from '../logic/preferencias'

const MUNICIPIOS = TELEFONOS.map((t) => t.municipio)

/** Detecta la colonia con el GPS y deja corregirla. Solo guarda colonia y municipio, nunca la calle. */
export default function EditorColonia({ valor, onCambio }: { valor: MiColonia | null; onCambio: (c: MiColonia) => void }) {
  const [municipio, setMunicipio] = useState(valor?.municipio ?? '')
  const [colonia, setColonia] = useState(valor?.colonia ?? '')
  const [buscando, setBuscando] = useState(false)
  const [aviso, setAviso] = useState('')

  async function detectar() {
    setBuscando(true); setAviso('')
    const u = await obtenerUbicacion(12000)
    if (!u.ok) { setAviso(MENSAJE_UBICACION[u.motivo]); setBuscando(false); return }
    const l = await municipioYColonia(u.coord)
    setBuscando(false)
    if (l.municipio === 'Municipio desconocido') { setAviso('No pudimos saber tu colonia. Escríbela abajo.'); return }
    setMunicipio(l.municipio); setColonia(l.colonia)
    onCambio({ municipio: l.municipio, colonia: l.colonia })
    if (!l.colonia) setAviso('Encontramos tu municipio pero no la colonia. Escríbela abajo.')
  }

  const guardarManual = () => municipio.trim() && onCambio({ municipio: municipio.trim(), colonia: colonia.trim() })

  return (
    <div>
      <button type="button" className="boton" onClick={detectar} disabled={buscando}>{buscando ? 'Buscando tu colonia…' : '📍 Usar mi ubicación'}</button>
      {aviso && <p className="aviso" role="status" style={{ marginTop: 10 }}>{aviso}</p>}
      <div style={{ height: 12 }} />
      <label className="chico suave" htmlFor="mc-municipio">Municipio</label>
      <input id="mc-municipio" className="campo" list="mc-municipios" value={municipio} onChange={(e) => setMunicipio(e.target.value)} onBlur={guardarManual} placeholder="Ej. Cuernavaca" />
      <datalist id="mc-municipios">{MUNICIPIOS.map((m) => <option key={m} value={m} />)}</datalist>
      <div style={{ height: 8 }} />
      <label className="chico suave" htmlFor="mc-colonia">Colonia</label>
      <input id="mc-colonia" className="campo" value={colonia} onChange={(e) => setColonia(e.target.value)} onBlur={guardarManual} placeholder="Ej. Chamilpa" />
      <p className="chico suave">Solo guardamos tu colonia en este teléfono. Nunca tu calle ni tu número.</p>
    </div>
  )
}
