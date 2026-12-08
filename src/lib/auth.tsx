import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { configurado, supabase } from './supabase'

export type Perfil = { id: string; nombre: string | null; es_uaem: boolean; rol: 'usuario' | 'equipo' | 'institucion'; accesorios: string[]; puesto: string[] }

type Sesion = { usuario: User | null; perfil: Perfil | null; cargando: boolean; recargarPerfil: () => Promise<void> }

const Ctx = createContext<Sesion>({ usuario: null, perfil: null, cargando: true, recargarPerfil: async () => {} })

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null)
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [cargando, setCargando] = useState(configurado)

  const cargarPerfil = useCallback(async (u: User | null) => {
    if (!u) return setPerfil(null)
    const { data } = await supabase.from('perfiles').select('*').eq('id', u.id).maybeSingle()
    setPerfil((data as Perfil) ?? null)
  }, [])

  useEffect(() => {
    if (!configurado) return
    supabase.auth.getSession().then(async ({ data }) => {
      setUsuario(data.session?.user ?? null)
      await cargarPerfil(data.session?.user ?? null)
      setCargando(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setUsuario(s?.user ?? null)
      cargarPerfil(s?.user ?? null)
    })
    return () => sub.subscription.unsubscribe()
  }, [cargarPerfil])

  return (
    <Ctx.Provider value={{ usuario, perfil, cargando, recargarPerfil: () => cargarPerfil(usuario) }}>{children}</Ctx.Provider>
  )
}

export const useSesion = () => useContext(Ctx)

const volverA = () => window.location.origin + window.location.pathname

export async function entrarConGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: volverA() } })
  if (error) throw error
}

export async function pedirCodigo(email: string) {
  const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo: volverA() } })
  if (error) throw error
}

export async function verificarCodigo(email: string, codigo: string) {
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: codigo.trim(), type: 'email' })
  if (error) throw error
}

export async function salir() {
  await supabase.auth.signOut()
}

export const esStaff = (p: Perfil | null) => !!p && (p.rol === 'equipo' || p.rol === 'institucion')
