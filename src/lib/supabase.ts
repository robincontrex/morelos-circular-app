import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { blobABase64, achicar } from './camara'
import type { ResultadoIA } from '../logic/clasificar'

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const CLAVE = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const configurado = !!(URL && CLAVE)

export const supabase: SupabaseClient = createClient(URL || 'https://sin-configurar.supabase.co', CLAVE || 'sin-clave', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
})

export const SIN_CONEXION = 'Sin conexión con el servidor. Revisa tu internet e intenta de nuevo.'

export function urlFoto(path: string | null | undefined): string {
  if (!path) return ''
  return supabase.storage.from('fotos').getPublicUrl(path).data.publicUrl
}

/** Sube una foto a fotos/<uid>/<carpeta>/<aleatorio>.jpg y regresa la ruta. */
export async function subirFoto(uid: string, carpeta: string, b: Blob, tipo = 'image/jpeg'): Promise<string> {
  const ext = tipo === 'image/png' ? 'png' : 'jpg'
  const ruta = `${uid}/${carpeta}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('fotos').upload(ruta, b, { contentType: tipo, upsert: false })
  if (error) throw new Error('No se pudo subir la foto: ' + error.message)
  return ruta
}

async function llamarIA<T>(accion: 'clasificar' | 'leerFecha', foto: Blob): Promise<T> {
  if (!configurado) throw new Error('sin_configurar')
  const imagen_base64 = await blobABase64(await achicar(foto, accion === 'clasificar' ? 768 : 1280))
  const { data, error } = await supabase.functions.invoke('ia', { body: { accion, imagen_base64 } })
  if (error || data?.error) throw new Error(data?.error || error?.message || 'ia')
  return data as T
}

export const iaClasificar = (foto: Blob) => llamarIA<ResultadoIA>('clasificar', foto)
export const iaLeerFecha = async (foto: Blob) => (await llamarIA<{ fecha: string | null }>('leerFecha', foto)).fecha
