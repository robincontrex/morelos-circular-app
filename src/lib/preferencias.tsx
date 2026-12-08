import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  AVATAR_INICIAL, CLAVES, PREFS_INICIALES, clasesDePreferencias, leerGuardado,
  type Avatar, type MiColonia, type Preferencias,
} from '../logic/preferencias'

type Ctx = {
  prefs: Preferencias; setPrefs: (p: Preferencias) => void
  avatar: Avatar; setAvatar: (a: Avatar) => void
  colonia: MiColonia | null; setColonia: (c: MiColonia | null) => void
  bienvenidaHecha: boolean; terminarBienvenida: () => void
}

const Contexto = createContext<Ctx | null>(null)

function guardado<T extends object>(clave: string, inicial: T): T {
  try { return leerGuardado(localStorage.getItem(clave), inicial) } catch { return inicial }
}
function guardar(clave: string, v: unknown) {
  try { v === null ? localStorage.removeItem(clave) : localStorage.setItem(clave, JSON.stringify(v)) } catch { /* modo privado */ }
}

export function ProveedorPreferencias({ children }: { children: ReactNode }) {
  const [prefs, setP] = useState(() => guardado(CLAVES.prefs, PREFS_INICIALES))
  const [avatar, setA] = useState(() => guardado(CLAVES.avatar, AVATAR_INICIAL))
  const [colonia, setC] = useState<MiColonia | null>(() => {
    const c = guardado<Partial<MiColonia>>(CLAVES.colonia, {})
    return c.municipio ? { municipio: c.municipio, colonia: c.colonia ?? '' } : null
  })
  const [bienvenidaHecha, setB] = useState(() => { try { return localStorage.getItem(CLAVES.bienvenida) === '1' } catch { return true } })

  useEffect(() => {
    const html = document.documentElement
    html.classList.remove('letra-grande', 'sin-animaciones')
    html.classList.add(...clasesDePreferencias(prefs))
  }, [prefs])

  const valor: Ctx = {
    prefs, setPrefs: (p) => { setP(p); guardar(CLAVES.prefs, p) },
    avatar, setAvatar: (a) => { setA(a); guardar(CLAVES.avatar, a) },
    colonia, setColonia: (c) => { setC(c); guardar(CLAVES.colonia, c) },
    bienvenidaHecha, terminarBienvenida: () => { setB(true); try { localStorage.setItem(CLAVES.bienvenida, '1') } catch { /* nada */ } },
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function usePreferencias(): Ctx {
  const c = useContext(Contexto)
  if (!c) throw new Error('usePreferencias fuera de ProveedorPreferencias')
  return c
}

/** Lee un texto en voz alta en español de México. */
export function leerEnVoz(texto: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(texto)
  u.lang = 'es-MX'
  u.rate = 0.95
  window.speechSynthesis.speak(u)
}

export const vozDisponible = () => typeof window !== 'undefined' && 'speechSynthesis' in window
