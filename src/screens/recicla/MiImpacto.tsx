import { QRCodeSVG } from 'qrcode.react'
import BuguiVivo from '../../components/BuguiVivo'
import Closet from './Closet'
import { RequiereCuenta } from '../../components/Comunes'
import { useSesion } from '../../lib/auth'
import { useTotales } from '../../lib/datos'
import { animoDeHambre, hambreDesde, etapaMascota, NOMBRE_ETAPA, siguienteUmbral } from '../../logic/mascota'
import { equivalencias, insigniasDe, TODAS_LAS_INSIGNIAS } from '../../logic/puntos'

export default function MiImpacto({ onWrapped, onPremios }: { onWrapped: () => void; onPremios: () => void }) {
  const { usuario, perfil } = useSesion()
  const { totales, puntos } = useTotales()
  const etapa = etapaMascota(totales.kilos)
  const hambre = hambreDesde(totales.ultima_actividad, new Date())
  const sig = siguienteUmbral(totales.kilos)
  const eq = equivalencias(totales.kilos)
  const ganadas = new Set(insigniasDe(totales.kilos, totales.reportes, totales.firmas).map((i) => i.nombre))

  return (
    <RequiereCuenta motivo="llevar la cuenta de lo que reciclas">
      <div className="vidrio tarjeta tarjeta-mascota">
        <BuguiVivo etapa={etapa} animo={animoDeHambre(hambre)} hambre={hambre} accesorios={perfil?.puesto ?? []} tam={130} />
        <div>
          <div className="etiqueta">{NOMBRE_ETAPA[etapa]}</div>
          <div className="dato"><span className="v">{totales.kilos.toFixed(1)} kg</span><span className="k">reciclados</span></div>
          <div className="chico suave">{sig !== null ? `Faltan ${(sig - totales.kilos).toFixed(1)} kg para que Bugui crezca` : 'Tu bugambilia ya floreció'}</div>
        </div>
      </div>

      <div style={{ marginTop: 12 }}><Closet etapa={etapa} hambre={hambre} onPremios={onPremios} /></div>

      <div className="rejilla2" style={{ marginTop: 12 }}>
        <div className="vidrio tarjeta dato"><span className="v">{puntos}</span><span className="k">puntos</span></div>
        <div className="vidrio tarjeta dato"><span className="v">{totales.entregas}</span><span className="k">entregas</span></div>
        <div className="vidrio tarjeta dato"><span className="v">{eq.botellas}</span><span className="k">botellas PET equivalentes</span></div>
        <div className="vidrio tarjeta dato"><span className="v">{eq.diasPromedio}</span><span className="k">días de basura de una persona en Morelos</span></div>
      </div>

      <h3>Insignias</h3>
      <div className="rejilla2">
        {TODAS_LAS_INSIGNIAS.map((i) => (
          <div key={i.nombre} className="vidrio tarjeta" style={{ opacity: ganadas.has(i.nombre) ? 1 : 0.4 }}>
            <div style={{ fontSize: 28 }}>{i.icono}</div>
            <b>{i.nombre}</b>
            <div className="chico suave">{i.descripcion}</div>
          </div>
        ))}
      </div>

      <button className="boton" style={{ marginTop: 14 }} onClick={onWrapped}>Crear mi resumen para compartir</button>

      {usuario && (
        <div className="vidrio tarjeta" style={{ marginTop: 14, textAlign: 'center' }}>
          <h3 style={{ marginTop: 0 }}>Tu código para entregar</h3>
          <p className="chico suave">Muéstralo en el punto de acopio o en una jornada. El equipo lo escanea, pesa lo que llevas y se te suman los kilos.</p>
          <div style={{ background: '#fff', padding: 14, borderRadius: 18, display: 'inline-block' }}>
            <QRCodeSVG value={`mc:${usuario.id}`} size={180} />
          </div>
        </div>
      )}
      <p className="chico suave">Cada kilo entregado da 10 puntos. En Cuernavaca cada persona genera en promedio 1.1 kg de basura al día (Plan de Acción Climática Municipal).</p>
    </RequiereCuenta>
  )
}
