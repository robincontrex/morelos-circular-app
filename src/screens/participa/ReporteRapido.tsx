import { useState } from 'react'
import Camara from '../../components/Camara'
import { PorConfirmar, RequiereCuenta } from '../../components/Comunes'
import { useSesion } from '../../lib/auth'
import { lugaresCercanos, municipioYColonia, NOMBRE_CERCANO, type Cercano, type Lugar } from '../../lib/geo-api'
import { configurado, iaClasificar, SIN_CONEXION, subirFoto, supabase } from '../../lib/supabase'
import { hoyNoPasaCamion, MENSAJE_UBICACION, obtenerUbicacion, redondear, telefonoMunicipio, type Coord } from '../../logic/geo'

const TIPOS = ['Bolsas de basura', 'Escombro', 'Llantas', 'Muebles o colchón', 'Animal muerto', 'Otro']
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export default function ReporteRapido() {
  return (
    <RequiereCuenta motivo="reportar un tiradero">
      <Flujo />
    </RequiereCuenta>
  )
}

function Flujo() {
  const { usuario } = useSesion()
  const [camara, setCamara] = useState(false)
  const [foto, setFoto] = useState<Blob | null>(null)
  const [tipo, setTipo] = useState('')
  const [coord, setCoord] = useState<Coord | null>(null)
  const [lugar, setLugar] = useState<Lugar | null>(null)
  const [cercanos, setCercanos] = useState<Cercano[]>([])
  const [dias, setDias] = useState<number[] | null>(null)
  const [editarDias, setEditarDias] = useState<number[] | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [paso, setPaso] = useState<'inicio' | 'analizando' | 'listo' | 'guardando' | 'guardado'>('inicio')

  async function conFoto(b: Blob) {
    setCamara(false); setFoto(b); setPaso('analizando'); setAviso(null)
    const [ia, ubic] = await Promise.all([
      iaClasificar(b).catch(() => null),
      obtenerUbicacion(12000),
    ])
    if (ia?.objeto) setTipo(ia.objeto)
    if (!ubic.ok) { setAviso(MENSAJE_UBICACION[ubic.motivo]); setPaso('listo'); return }
    setCoord(ubic.coord)
    const [l, c] = await Promise.all([municipioYColonia(ubic.coord), lugaresCercanos(ubic.coord)])
    setLugar(l); setCercanos(c)
    if (configurado && l.colonia) {
      const { data } = await supabase.from('dias_recoleccion').select('dias').eq('municipio', l.municipio).eq('colonia', l.colonia).maybeSingle()
      setDias((data?.dias as number[] | undefined) ?? null)
    }
    setPaso('listo')
  }

  async function guardarDias() {
    if (!lugar || !editarDias) return
    const { error } = await supabase.from('dias_recoleccion').upsert({ municipio: lugar.municipio, colonia: lugar.colonia, dias: editarDias })
    if (error) { setAviso(SIN_CONEXION); return }
    setDias(editarDias); setEditarDias(null)
  }

  async function guardar() {
    if (!foto || !coord || !usuario) return
    setPaso('guardando'); setAviso(null)
    try {
      const path = await subirFoto(usuario.id, 'reportes', foto)
      const { error } = await supabase.from('reportes').insert({
        foto_path: path, tipo_residuo: tipo || null, ...redondear(coord),
        municipio: lugar?.municipio ?? null, colonia: lugar?.colonia ?? null, cercanos, sin_camion: sinCamion,
      })
      if (error) throw error
      setPaso('guardado')
    } catch {
      setAviso(SIN_CONEXION); setPaso('listo')
    }
  }

  const sinCamion = hoyNoPasaCamion(dias, new Date())
  const tel = lugar ? telefonoMunicipio(lugar.municipio) : null
  const guion = `Buen día, quiero reportar ${tipo ? tipo.toLowerCase() : 'basura'} tirada en la vía pública` +
    (lugar ? ` en la colonia ${lugar.colonia || 'que le indico'}, ${lugar.municipio}` : '') +
    (cercanos.length ? `, cerca de ${NOMBRE_CERCANO[cercanos[0].tipo]} ${cercanos[0].nombre}` : '') +
    '. ¿Me puede dar un número de folio, por favor?'

  if (camara) return <Camara onFoto={conFoto} onCerrar={() => setCamara(false)} texto="Foto del tiradero" />

  if (paso === 'guardado')
    return (
      <div className="vidrio tarjeta ok">
        <b>Reporte guardado.</b>
        <p className="chico">El equipo lo revisa y lo publica en la bitácora de la zona sin tu nombre. Así se junta evidencia para que se atienda.</p>
        <button className="boton secundario" onClick={() => { setFoto(null); setTipo(''); setCoord(null); setLugar(null); setCercanos([]); setDias(null); setPaso('inicio') }}>Hacer otro reporte</button>
      </div>
    )

  if (paso === 'inicio')
    return (
      <div className="vidrio tarjeta">
        <h3 style={{ marginTop: 0 }}>¿Viste un tiradero?</h3>
        <p className="chico suave">Toma la foto ahí mismo. La app reconoce qué es, ubica el lugar y te dice a quién llamar. Solo guardamos la zona aproximada, nunca tu dirección.</p>
        <button className="boton" onClick={() => setCamara(true)}>📸 Tomar foto</button>
      </div>
    )

  return (
    <div>
      {foto && <img className="foto" src={URL.createObjectURL(foto)} alt="Foto del reporte" style={{ maxHeight: 220 }} />}
      {paso === 'analizando' && <p className="suave">Analizando foto y ubicación…</p>}
      {aviso && <p className="aviso">{aviso}</p>}

      {paso !== 'analizando' && (
        <>
          <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
            <div className="etiqueta">¿Qué hay tirado?</div>
            <input className="campo" value={tipo} onChange={(e) => setTipo(e.target.value)} placeholder="Ej. bolsas de basura" />
            <div className="fila envolver" style={{ marginTop: 8 }}>
              {TIPOS.map((t) => <button key={t} className={'chip' + (tipo === t ? ' activo' : '')} onClick={() => setTipo(t)}>{t}</button>)}
            </div>
          </div>

          {lugar && (
            <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
              <div className="etiqueta">Dónde</div>
              <b>{lugar.colonia ? `${lugar.colonia}, ` : ''}{lugar.municipio}</b>
              {cercanos.length > 0 && (
                <div className="chico" style={{ marginTop: 6 }}>
                  ⚠️ Cerca de: {cercanos.slice(0, 3).map((c) => `${NOMBRE_CERCANO[c.tipo]} ${c.nombre} (${c.distancia} m)`).join(', ')}
                </div>
              )}
              <div className="separador" />
              {sinCamion === true && <p className="aviso" style={{ margin: 0 }}>🚛 Hoy no pasa el camión en esta colonia. Esto es tiradero, no basura esperando al camión.</p>}
              {sinCamion === false && <p className="chico" style={{ margin: 0 }}>🚛 Hoy sí pasa el camión aquí. Si es basura sacada para el camión, mejor espera unas horas.</p>}
              {sinCamion === null && lugar.colonia && editarDias === null && (
                <button className="chip" onClick={() => setEditarDias([])}>¿Sabes qué días pasa el camión? Regístralo</button>
              )}
              {editarDias !== null && (
                <div>
                  <div className="chico">¿Qué días pasa el camión en {lugar.colonia}?</div>
                  <div className="fila envolver" style={{ margin: '8px 0' }}>
                    {DIAS.map((d, i) => (
                      <button key={d} className={'chip' + (editarDias.includes(i) ? ' activo' : '')}
                        onClick={() => setEditarDias(editarDias.includes(i) ? editarDias.filter((x) => x !== i) : [...editarDias, i])}>{d}</button>
                    ))}
                  </div>
                  <button className="boton chico" disabled={!editarDias.length} onClick={guardarDias}>Guardar días</button>
                </div>
              )}
            </div>
          )}

          {lugar && (
            <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
              <div className="etiqueta">Le toca a</div>
              <b>Ayuntamiento de {lugar.municipio}</b>
              {tel?.telefono ? (
                <>
                  <div className="fila" style={{ margin: '10px 0' }}>
                    <a className="boton" href={`tel:${tel.telefono.replace(/\s/g, '')}`}>📞 Llamar al {tel.telefono}</a>
                  </div>
                  {tel.porConfirmar && <PorConfirmar texto="Número por confirmar" />}
                </>
              ) : (
                <p className="chico">Aún no tenemos el número de este municipio. Acude a tu ayudantía o revisa ¿Quién hace qué?</p>
              )}
              <div className="chico" style={{ marginTop: 8 }}><b>Qué decir:</b> “{guion}”</div>
            </div>
          )}

          <button className="boton" style={{ marginTop: 14 }} disabled={!coord || paso === 'guardando'} onClick={guardar}>
            {paso === 'guardando' ? 'Guardando…' : 'Guardar reporte en la bitácora'}
          </button>
          {!coord && <p className="chico suave">Para guardar el reporte necesitamos la ubicación.</p>}
        </>
      )}
    </div>
  )
}
