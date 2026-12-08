import { useEffect, useState } from 'react'

// Android/Chrome avisa una sola vez que la app se puede instalar; lo guardamos para el botón "Instalar".
type AvisoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let aviso: AvisoInstalar | null = null
const oyentes = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aviso = e as AvisoInstalar; oyentes.forEach((f) => f()) })
  window.addEventListener('appinstalled', () => { aviso = null; oyentes.forEach((f) => f()) })
}

export function yaInstalada() {
  return typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true)
}

export function sistema(): 'ios' | 'android' | 'otro' {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'otro'
}

export function useInstalar() {
  const [, refrescar] = useState(0)
  useEffect(() => { const f = () => refrescar((n) => n + 1); oyentes.add(f); return () => { oyentes.delete(f) } }, [])
  return {
    puede: !!aviso,
    instalar: async () => {
      if (!aviso) return false
      await aviso.prompt()
      const { outcome } = await aviso.userChoice
      aviso = null
      refrescar((n) => n + 1)
      return outcome === 'accepted'
    },
  }
}
