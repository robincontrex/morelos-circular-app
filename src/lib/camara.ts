export type MotivoCamara = 'permiso' | 'sin_camara' | 'navegador' | 'otro'
export type RespuestaCamara = { ok: true; stream: MediaStream } | { ok: false; motivo: MotivoCamara }

export async function pedirCamara(): Promise<RespuestaCamara> {
  // Instagram, Facebook y otros navegadores internos no dan acceso a la cámara
  if (!navigator.mediaDevices?.getUserMedia) return { ok: false, motivo: 'navegador' }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
      audio: false,
    })
    return { ok: true, stream }
  } catch (e) {
    const n = (e as { name?: string })?.name
    if (n === 'NotAllowedError' || n === 'SecurityError') return { ok: false, motivo: 'permiso' }
    if (n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'NotReadableError') return { ok: false, motivo: 'sin_camara' }
    return { ok: false, motivo: 'otro' }
  }
}

export const MENSAJE_CAMARA: Record<MotivoCamara, string> = {
  permiso: 'Necesitamos permiso para usar la cámara. Actívalo en los ajustes del navegador o de la app y vuelve a intentar.',
  sin_camara: 'No encontramos una cámara disponible en este dispositivo.',
  navegador: 'Este navegador no deja usar la cámara. Abre la página en Chrome o Safari (menú ⋯ → Abrir en el navegador) o instala la app.',
  otro: 'No se pudo abrir la cámara. Cierra otras apps que la usen e intenta de nuevo.',
}

/** Toma una foto JPEG del video en vivo (lado mayor ≤ maxLado). */
export function capturar(video: HTMLVideoElement, maxLado = 1280): Promise<Blob> {
  const w = video.videoWidth || 1280
  const h = video.videoHeight || 960
  const k = Math.min(1, maxLado / Math.max(w, h))
  const c = document.createElement('canvas')
  c.width = Math.round(w * k)
  c.height = Math.round(h * k)
  c.getContext('2d')!.drawImage(video, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('captura'))), 'image/jpeg', 0.8))
}

export function blobABase64(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(String(r.result).split(',')[1] ?? '')
    r.onerror = () => rej(r.error)
    r.readAsDataURL(b)
  })
}

/** Achica una foto (lado mayor = maxLado) para mandarla más rápido. Si algo falla, regresa la original. */
export async function achicar(b: Blob, maxLado = 768, calidad = 0.75): Promise<Blob> {
  try {
    const img = await createImageBitmap(b)
    const k = Math.min(1, maxLado / Math.max(img.width, img.height))
    if (k === 1 && b.size < 300_000) return b
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * k)
    c.height = Math.round(img.height * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise((res) => c.toBlob((x) => res(x ?? b), 'image/jpeg', calidad))
  } catch {
    return b
  }
}
