import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useSesion } from '../lib/auth'
import { usePreferencias } from '../lib/preferencias'
import Avatar from './Avatar'
import { configurado } from '../lib/supabase'

export function PorConfirmar({ texto = 'Por confirmar' }: { texto?: string }) {
  return <span className="por-confirmar" title="Dato que el equipo aún está verificando">{texto}</span>
}

export function Encabezado({ etiqueta, titulo, resaltado }: { etiqueta?: string; titulo: string; resaltado?: string }) {
  const { avatar } = usePreferencias()
  return (
    <header className="encabezado">
      <div>
        <h1 className="titulo" aria-label={etiqueta ? `${etiqueta}: ${titulo} ${resaltado ?? ''}` : undefined}>
          {titulo} {resaltado && <b>{resaltado}</b>}
        </h1>
      </div>
      <Link to="/perfil" className="avatar" aria-label="Mi perfil">
        <Avatar avatar={avatar} tam={44} />
      </Link>
    </header>
  )
}

export function RequiereCuenta({ children, motivo }: { children: ReactNode; motivo: string }) {
  const { usuario, cargando } = useSesion()
  if (!configurado) return <AvisoConfig />
  if (cargando) return <p className="suave">Cargando…</p>
  if (!usuario)
    return (
      <div className="vidrio tarjeta">
        <p style={{ marginTop: 0 }}>Para {motivo} necesitas una cuenta. Así tu participación cuenta y nadie puede hacerse pasar por ti.</p>
        <Link className="boton" to="/perfil">Entrar o crear cuenta</Link>
      </div>
    )
  return <>{children}</>
}

export function AvisoConfig() {
  return (
    <p className="aviso">
      La app todavía no está conectada a su base de datos. Esta parte se activa cuando el equipo termine la configuración.
    </p>
  )
}

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return <p className="suave chico">{texto}</p>
}

export function fechaCorta(iso: string) {
  return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}
