import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import BuguiVivo from '../../components/BuguiVivo'
import { IcoCamara, IcoParticipa, IcoQR, IcoRecicla } from '../../components/Iconos'
import { sistema, useInstalar, yaInstalada } from '../../lib/instalar'

const ENLACE = 'https://robincontrex.github.io/morelos-circular-app/#/descargar'

export default function Descargar() {
  const { puede, instalar } = useInstalar()
  const [aviso, setAviso] = useState('')
  const so = sistema()
  const instalada = yaInstalada()

  const compartir = async () => {
    const datos = { title: 'Morelos Circular', text: 'Separa, recicla y reporta en tu colonia. Descarga la app:', url: ENLACE }
    try {
      if (navigator.share) { await navigator.share(datos); return }
      await navigator.clipboard.writeText(ENLACE)
      setAviso('Enlace copiado. Pégalo donde quieras compartirlo.')
    } catch { /* canceló */ }
  }

  return (
    <main className="pantalla">
      <section className="saludo" style={{ minHeight: 230 }}>
        <div className="saludo-texto">
          <div className="saludo-hola">Gratis · Android y iPhone</div>
          <h1>Llévate Morelos <span style={{ color: 'var(--bugambilia)' }}>Circular</span></h1>
          <div className="saludo-chips"><span>Sin tienda</span><span>Pesa muy poco</span></div>
        </div>
        <div className="saludo-bugui"><BuguiVivo pose="saludo" tam={112} /></div>
      </section>

      {instalada ? (
        <div className="ok" style={{ marginBottom: 14 }}>Ya tienes la app instalada. ¡Gracias por sumarte!</div>
      ) : puede ? (
        <button className="boton" style={{ marginBottom: 14 }} onClick={async () => setAviso((await instalar()) ? '¡Listo! Búscala en tu pantalla de inicio.' : '')}>
          Instalar la app
        </button>
      ) : null}
      {aviso && <p className="ok">{aviso}</p>}

      {!instalada && (
        <section className="vidrio tarjeta">
          <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 12px' }}>Cómo instalarla</h2>
          {(so === 'ios' || so === 'otro') && (
            <div className="fila-ahora lavanda">
              <span className="ico" aria-hidden="true" style={{ fontWeight: 700 }}>1</span>
              <div><b>En iPhone, con Safari</b><div className="chico">Toca el botón Compartir (el cuadrito con flecha) y luego “Agregar a inicio”.</div></div>
            </div>
          )}
          {(so === 'android' || so === 'otro') && (
            <div className="fila-ahora menta">
              <span className="ico" aria-hidden="true" style={{ fontWeight: 700 }}>{so === 'otro' ? 2 : 1}</span>
              <div><b>En Android, con Chrome</b><div className="chico">{puede ? 'Toca “Instalar la app”, arriba.' : 'Abre el menú (los tres puntitos) y toca “Instalar app” o “Agregar a pantalla principal”.'}</div></div>
            </div>
          )}
          <p className="suave chico" style={{ marginBottom: 0 }}>Queda como cualquier app, con su ícono, y se abre sin la barra del navegador.</p>
        </section>
      )}

      <section className="vidrio tarjeta">
        <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 12px' }}>Lo que puedes hacer</h2>
        <div className="acciones" style={{ marginBottom: 0 }}>
          <div className="accion"><span className="accion-ico t-lima" aria-hidden="true"><IcoCamara /></span>Saber en qué bote va</div>
          <div className="accion"><span className="accion-ico t-crema" aria-hidden="true"><IcoRecicla /></span>Encontrar acopios</div>
          <div className="accion"><span className="accion-ico t-rosa" aria-hidden="true"><IcoParticipa /></span>Reportar en tu colonia</div>
          <div className="accion"><span className="accion-ico t-lavanda" aria-hidden="true"><IcoQR /></span>Juntar puntos</div>
        </div>
      </section>

      <section className="vidrio tarjeta" style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 4px' }}>Compártela</h2>
        <p className="suave chico" style={{ marginTop: 0 }}>Que tus vecinos escaneen este código con la cámara.</p>
        <div style={{ display: 'inline-block', padding: 14, background: '#fff', borderRadius: 22, boxShadow: 'var(--sombra)' }}>
          <QRCodeSVG value={ENLACE} size={180} fgColor="#1f1a1d" />
        </div>
        <button className="boton secundario" style={{ marginTop: 14 }} onClick={compartir}>Compartir enlace</button>
      </section>

      {/* Recarga para que quien llega por primera vez pase por la bienvenida */}
      <a href="#/inicio" className="boton lima" onClick={(e) => { e.preventDefault(); window.location.hash = '#/inicio'; window.location.reload() }}>Abrir la app</a>
    </main>
  )
}
