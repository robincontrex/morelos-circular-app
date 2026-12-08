import { IcoBocina } from './Iconos'
import { leerEnVoz, usePreferencias, vozDisponible } from '../lib/preferencias'

/** Botón para escuchar un texto. Solo aparece si la persona activó "Leer en voz alta". */
export default function BotonLeer({ texto, etiqueta = 'Escuchar' }: { texto: string; etiqueta?: string }) {
  const { prefs } = usePreferencias()
  if (!prefs.leerVoz || !vozDisponible()) return null
  return <button type="button" className="chip" onClick={() => leerEnVoz(texto)} aria-label={`${etiqueta}: leer en voz alta`}><IcoBocina />{etiqueta}</button>
}
