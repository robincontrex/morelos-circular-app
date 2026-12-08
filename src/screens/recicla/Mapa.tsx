import { useEffect, useRef, useState } from 'react'
import { ESTILO_MAPA, maplibregl } from '../../lib/mapa'
import { PorConfirmar } from '../../components/Comunes'
import { IcoCalendario, IcoRecicla } from '../../components/Iconos'
import { PUNTOS_BASE, puntoVigente, type PuntoAcopio } from '../../data/puntosBase'
import { CAMPUS_CHAMILPA, MENSAJE_UBICACION, distanciaM, obtenerUbicacion } from '../../logic/geo'
import { configurado, supabase } from '../../lib/supabase'

const ESTILO = ESTILO_MAPA

function escapar(t: string) {
  return t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

const SVG = (d: string) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const ICONO_PUNTO = SVG('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>')
const ICONO_EVENTO = SVG('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')

export default function Mapa() {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<maplibregl.Map | null>(null)
  const [puntos, setPuntos] = useState<PuntoAcopio[]>(PUNTOS_BASE)
  const [aviso, setAviso] = useState<string | null>(null)
  const [yo, setYo] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    if (!configurado) return
    supabase.from('puntos_acopio').select('*').then(({ data }) => {
      if (data && data.length) setPuntos(data as PuntoAcopio[])
    })
  }, [])

  useEffect(() => {
    if (!caja.current) return
    let m: maplibregl.Map
    try {
      m = new maplibregl.Map({
        container: caja.current, style: ESTILO,
        center: [CAMPUS_CHAMILPA.lng - 0.001, CAMPUS_CHAMILPA.lat - 0.002], zoom: 15, pitch: 55, bearing: -17,
        attributionControl: { compact: true },
      })
    } catch {
      setAviso('Tu teléfono no pudo dibujar el mapa 3D. Abajo tienes la lista de puntos.')
      return
    }
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right')
    m.on('error', () => setAviso('No se pudo cargar el mapa. Revisa tu conexión; la lista de abajo sí funciona.'))
    mapa.current = m
    return () => { m.remove(); mapa.current = null }
  }, [])

  const visibles = puntos.filter((p) => puntoVigente(p, new Date()))

  useEffect(() => {
    const m = mapa.current
    if (!m) return
    const marcadores = visibles.map((p) => {
      const el = document.createElement('div')
      el.className = 'marcador' + (p.tipo === 'evento' ? ' evento' : '')
      el.innerHTML = p.tipo === 'evento' ? ICONO_EVENTO : ICONO_PUNTO
      const html = `<b>${escapar(p.nombre)}</b><br/><small>${escapar(p.recibe.join(', '))}</small>` +
        (p.horario ? `<br/><small>${escapar(p.horario)}</small>` : '') +
        (p.direccion ? `<br/><small>${escapar(p.direccion)}</small>` : '') +
        (p.por_confirmar ? '<br/><span class="por-confirmar">Por confirmar</span>' : '') +
        `<br/><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}">Cómo llegar</a>`
      return new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat])
        .setPopup(new maplibregl.Popup({ offset: 18 }).setHTML(html)).addTo(m)
    })
    return () => marcadores.forEach((mk) => mk.remove())
  }, [visibles.map((p) => p.id).join()]) // eslint-disable-line react-hooks/exhaustive-deps

  async function ubicarme() {
    const r = await obtenerUbicacion(10000)
    if (!r.ok) { setAviso(MENSAJE_UBICACION[r.motivo]); return }
    setYo(r.coord)
    const m = mapa.current
    if (m) {
      m.flyTo({ center: [r.coord.lng, r.coord.lat], zoom: 15.5, pitch: 60 })
      const el = document.createElement('div'); el.className = 'marcador yo'
      new maplibregl.Marker({ element: el }).setLngLat([r.coord.lng, r.coord.lat]).addTo(m)
    }
  }

  const ordenados = yo ? [...visibles].sort((a, b) => distanciaM(yo, a) - distanciaM(yo, b)) : visibles

  return (
    <div>
      <div className="mapa-caja vidrio" ref={caja} />
      <button className="boton secundario" style={{ marginTop: 10 }} onClick={ubicarme}>Ver los más cercanos a mí</button>
      {aviso && <p className="aviso">{aviso}</p>}
      <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
        <b>¿Cómo gano puntos?</b>
        <p className="suave chico" style={{ margin: '4px 0 0' }}>
          Lleva tu material a un acopio de la campaña Morelos Circular y enseña tu código QR (está en Mi impacto).
          El equipo pesa lo que entregas y te suma 10 puntos por cada kilo. En los otros centros del mapa también puedes
          reciclar, pero ahí no hay quien escanee tu código.
        </p>
      </div>
      <div className="vidrio tarjeta" style={{ marginTop: 12 }}>
        {ordenados.map((p) => (
          <div className="lista-item" key={p.id}>
            <div className={'punto-ico' + (p.tipo === 'evento' ? ' evento' : '')} aria-hidden="true">
              {p.tipo === 'evento' ? <IcoCalendario /> : <IcoRecicla />}
            </div>
            <div style={{ flex: 1 }}>
              <b>{p.nombre}</b> {p.por_confirmar && <PorConfirmar />}
              <div className="suave chico">{p.recibe.join(' · ')}</div>
              {p.horario && <div className="suave chico">{p.horario}</div>}
              {p.direccion && <div className="chico">{p.direccion}</div>}
              {p.programa && <div className="tenue chico">{p.programa}</div>}
              {yo && <div className="chico">a {(distanciaM(yo, p) / 1000).toFixed(1)} km</div>}
            </div>
            <a className="chip" target="_blank" rel="noopener" href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`}>Ir</a>
          </div>
        ))}
        {visibles.length < puntos.length && (
          <p className="suave chico">Hay {puntos.length - visibles.length} evento(s) que no están activos hoy, por eso no salen.</p>
        )}
      </div>
    </div>
  )
}
