import { useState } from 'react'
import BotonLeer from '../../components/BotonLeer'
import Camara from '../../components/Camara'
import { PorConfirmar, RequiereCuenta } from '../../components/Comunes'
import { useSesion } from '../../lib/auth'
import { lugaresCercanos, municipioYColonia, NOMBRE_CERCANO, type Cercano, type Lugar } from '../../lib/geo-api'
import { usePreferencias } from '../../lib/preferencias'
import { configurado, iaClasificar, SIN_CONEXION, subirFoto, supabase } from '../../lib/supabase'
import { hoyNoPasaCamion, MENSAJE_UBICACION, obtenerUbicacion, redondear, type Coord } from '../../logic/geo'
import { correoPropaem, mensajeReporte, PROBLEMAS, rutaReporte, type Problema } from '../../logic/rutaReporte'

const TIPOS = ['Bolsas de basura', 'Escombro', 'Llantas', 'Muebles o colchón', 'Animal muerto', 'Otro']
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const sinEspacios = (t: string) => t.replace(/\s/g, '')

export default function ReporteRapido() {
  return (
    <RequiereCuenta motivo="reportar un tiradero">
      <Flujo />
    </RequiereCuenta>
  )
}

function Flujo() {
  const { usuario } = useSesion()
  const { colonia: miColonia } = usePreferencias()
  const [problema, setProblema] = useState<Problema | null>(null)
  const [camara, setCamara] = useState(false)
  const [foto, setFoto] = useState<Blob | null>(null)
  const [tipo, setTipo] = useState('')
  const [coord, setCoord] = useState<Coord | null>(null)
  const [lugar, setLugar] = useState<Lugar | null>(null)
  const [corrigiendo, setCorrigiendo] = useState(false)
  const [cercanos, setCercanos] = useState<Cercano[]>([])
  const [dias, setDias] = useState<number[] | null>(null)
  const [editarDias, setEditarDias] = useState<number[] | null>(null)
  const [folio, setFolio] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [paso, setPaso] = useState<'inicio' | 'analizando' | 'listo' | 'guardando' | 'guardado'>('inicio')

  async function conFoto(b: Blob) {
    setCamara(false); setFoto(b); setPaso('analizando'); setAviso(null)
    const [ia, ubic] = await Promise.all([iaClasificar(b).catch(() => null), obtenerUbicacion(12000)])
    if (ia?.objeto) setTipo(ia.objeto)
    if (!ubic.ok) {
      setAviso(MENSAJE_UBICACION[ubic.motivo])
      if (miColonia) setLugar({ municipio: miColonia.municipio, colonia: miColonia.colonia })
      setPaso('listo'); return
    }
    setCoord(ubic.coord)
    const [l, c] = await Promise.all([municipioYColonia(ubic.coord), lugaresCercanos(ubic.coord)])
    const lugarFinal = l.municipio === 'Municipio desconocido' && miColonia ? { municipio: miColonia.municipio, colonia: miColonia.colonia } : l
    setLugar(lugarFinal); setCercanos(c)
    if (c.some((x) => x.tipo === 'barranca' || x.tipo === 'rio') && problema === 'tiradero') setProblema('barranca')
    if (configurado && lugarFinal.colonia) {
      const { data } = await supabase.from('dias_recoleccion').select('dias').eq('municipio', lugarFinal.municipio).eq('colonia', lugarFinal.colonia).maybeSingle()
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

  const sinCamion = hoyNoPasaCamion(dias, new Date())
  const ruta = problema && lugar ? rutaReporte(problema, lugar.municipio) : null
  const cerca = cercanos[0] ? `${NOMBRE_CERCANO[cercanos[0].tipo]} ${cercanos[0].nombre}` : undefined
  const mensaje = problema ? mensajeReporte({ problema, tipo, colonia: lugar?.colonia, municipio: lugar?.municipio, cerca, fecha: new Date() }) : ''

  async function copiar() {
    try { await navigator.clipboard.writeText(mensaje); setCopiado(true) } catch { setCopiado(false) }
  }

  async function guardar() {
    if (!foto || !coord || !usuario || !problema) return
    setPaso('guardando'); setAviso(null)
    try {
      const path = await subirFoto(usuario.id, 'reportes', foto)
      const { error } = await supabase.from('reportes').insert({
        foto_path: path, tipo_residuo: tipo || null, ...redondear(coord),
        municipio: lugar?.municipio ?? null, colonia: lugar?.colonia || null, cercanos, sin_camion: sinCamion,
        problema, folio: folio.trim() || null, autoridad: ruta?.quien ?? null,
      })
      if (error) throw error
      setPaso('guardado')
    } catch {
      setAviso(SIN_CONEXION); setPaso('listo')
    }
  }

  function reiniciar() {
    setProblema(null); setFoto(null); setTipo(''); setCoord(null); setLugar(null); setCercanos([]); setDias(null); setFolio(''); setCopiado(false); setPaso('inicio')
  }

  if (camara) return <Camara onFoto={conFoto} onCerrar={() => setCamara(false)} texto="Foto como evidencia" />

  if (paso === 'guardado')
    return (
      <div className="vidrio tarjeta ok" role="status">
        <b>Reporte guardado{folio.trim() ? ` con folio ${folio.trim()}` : ''}.</b>
        <p className="chico">El equipo lo revisa y lo publica en la bitácora de la zona sin tu nombre. La foto, la fecha y el folio son la evidencia para exigir que se atienda.</p>
        <button className="boton secundario" onClick={reiniciar}>Hacer otro reporte</button>
      </div>
    )

  if (paso === 'inicio')
    return (
      <div className="vidrio tarjeta">
        <h3 style={{ marginTop: 0 }}>¿Qué está pasando?</h3>
        <div className="rejilla2" role="group" aria-label="Tipo de problema">
          {PROBLEMAS.map(([id, t]) => (
            <button key={id} className={'chip' + (problema === id ? ' activo' : '')} aria-pressed={problema === id} style={{ borderRadius: 18, padding: '12px 14px', justifyContent: 'center' }} onClick={() => setProblema(id)}>{t}</button>
          ))}
        </div>
        <p className="chico suave">Toma la foto ahí mismo: es tu evidencia. La app ubica la colonia, te dice a quién le toca y te deja el mensaje listo. Solo guardamos la zona aproximada, nunca tu dirección.</p>
        <button className="boton" disabled={!problema} onClick={() => setCamara(true)}>📸 Tomar foto</button>
      </div>
    )

  return (
    <div>
      {foto && <img className="foto" src={URL.createObjectURL(foto)} alt="Foto del reporte" style={{ maxHeight: 220 }} />}
      {paso === 'analizando' && <p className="suave" role="status">Analizando foto y ubicación…</p>}
      {aviso && <p className="aviso" role="alert">{aviso}</p>}

      {paso !== 'analizando' && (
        <>
          <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
            <label className="etiqueta" htmlFor="rep-tipo">¿Qué hay?</label>
            <input id="rep-tipo" className="campo" value={tipo} onChange={(e) => setTipo(e.target.value)} placeholder="Ej. bolsas de basura" />
            <div className="fila envolver" style={{ marginTop: 8 }}>
              {TIPOS.map((t) => <button key={t} className={'chip' + (tipo === t ? ' activo' : '')} aria-pressed={tipo === t} onClick={() => setTipo(t)}>{t}</button>)}
            </div>
          </div>

          <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
            <div className="etiqueta">Dónde</div>
            {!corrigiendo ? (
              <div className="fila" style={{ justifyContent: 'space-between' }}>
                <b>{lugar ? [lugar.colonia || 'Colonia sin identificar', lugar.municipio].join(', ') : 'Sin ubicación'}</b>
                <button className="chip" onClick={() => { setLugar(lugar ?? { municipio: miColonia?.municipio ?? '', colonia: miColonia?.colonia ?? '' }); setCorrigiendo(true) }}>Corregir</button>
              </div>
            ) : (
              <div>
                <label className="chico suave" htmlFor="rep-col">Colonia</label>
                <input id="rep-col" className="campo" value={lugar?.colonia ?? ''} onChange={(e) => setLugar({ municipio: lugar?.municipio ?? '', colonia: e.target.value })} />
                <label className="chico suave" htmlFor="rep-mun">Municipio</label>
                <input id="rep-mun" className="campo" value={lugar?.municipio ?? ''} onChange={(e) => setLugar({ colonia: lugar?.colonia ?? '', municipio: e.target.value })} />
                <button className="boton chico" style={{ marginTop: 8 }} onClick={() => setCorrigiendo(false)}>Listo</button>
              </div>
            )}
            {cercanos.length > 0 && (
              <div className="chico" style={{ marginTop: 6 }}>
                ⚠️ Cerca de: {cercanos.slice(0, 3).map((c) => `${NOMBRE_CERCANO[c.tipo]} ${c.nombre} (${c.distancia} m)`).join(', ')}
              </div>
            )}
            {problema !== 'barranca' && lugar?.colonia && (
              <>
                <div className="separador" />
                {sinCamion === true && <p className="aviso" style={{ margin: 0 }}>🚛 Hoy no pasa el camión en esta colonia. Esto es tiradero, no basura esperando al camión.</p>}
                {sinCamion === false && <p className="chico" style={{ margin: 0 }}>🚛 Hoy sí pasa el camión aquí. Si es basura sacada para el camión, mejor espera unas horas.</p>}
                {sinCamion === null && editarDias === null && <button className="chip" onClick={() => setEditarDias([])}>¿Sabes qué días pasa el camión? Regístralo</button>}
                {editarDias !== null && (
                  <div>
                    <div className="chico">¿Qué días pasa el camión en {lugar.colonia}?</div>
                    <div className="fila envolver" style={{ margin: '8px 0' }}>
                      {DIAS.map((d, i) => (
                        <button key={d} className={'chip' + (editarDias.includes(i) ? ' activo' : '')} aria-pressed={editarDias.includes(i)}
                          onClick={() => setEditarDias(editarDias.includes(i) ? editarDias.filter((x) => x !== i) : [...editarDias, i])}>{d}</button>
                      ))}
                    </div>
                    <button className="boton chico" disabled={!editarDias.length} onClick={guardarDias}>Guardar días</button>
                  </div>
                )}
              </>
            )}
          </div>

          {ruta && (
            <div className="vidrio tarjeta menta" style={{ marginTop: 12 }}>
              <div className="etiqueta">Le toca a</div>
              <b>{ruta.quien}</b>
              <div className="fila envolver" style={{ margin: '10px 0' }}>
                {ruta.telefono && <a className="boton chico" href={`tel:${sinEspacios(ruta.telefono)}`}>📞 Llamar al {ruta.telefono}</a>}
                {ruta.correo && <a className="boton chico secundario" href={correoPropaem('Denuncia: basura en barranca', mensaje)}>✉️ Mandar correo</a>}
              </div>
              {ruta.porConfirmar && ruta.telefono && <PorConfirmar texto="Número por confirmar" />}
              <p className="chico" style={{ marginTop: 6 }}>{ruta.nota}</p>
              <div className="separador" />
              <div className="etiqueta">Qué decir</div>
              <p className="chico" style={{ margin: '4px 0 8px' }}>“{mensaje}”</p>
              <div className="fila envolver">
                <button className="chip" onClick={copiar}>{copiado ? '✓ Copiado' : '📋 Copiar mensaje'}</button>
                <BotonLeer texto={mensaje} etiqueta="Escuchar mensaje" />
              </div>
              <div className="separador" />
              <label className="etiqueta" htmlFor="rep-folio">¿Te dieron número de folio?</label>
              <input id="rep-folio" className="campo" maxLength={40} value={folio} onChange={(e) => setFolio(e.target.value)} placeholder="Escríbelo aquí (opcional)" />
            </div>
          )}

          <button className="boton" style={{ marginTop: 14 }} disabled={!coord || paso === 'guardando'} onClick={guardar}>
            {paso === 'guardando' ? 'Guardando…' : 'Guardar reporte en la bitácora'}
          </button>
          {!coord && <p className="chico suave">Para guardar el reporte en la bitácora necesitamos la ubicación de la foto. Aun así puedes llamar con el mensaje de arriba.</p>}
        </>
      )}
    </div>
  )
}
