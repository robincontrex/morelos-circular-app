import type { Telefono } from '../logic/geo'

// Números para reportar basura tirada en la vía pública, por municipio.
export const TELEFONOS: Telefono[] = [
  {
    municipio: 'Cuernavaca',
    telefono: '777 310 00 00',
    porConfirmar: false,
    fuente: 'Boletín B1016 del Ayuntamiento de Cuernavaca, 14 de marzo de 2026 (cuernavaca.gob.mx/?p=57318)',
  },
  { municipio: 'Jiutepec', telefono: null, porConfirmar: true },
  { municipio: 'Temixco', telefono: null, porConfirmar: true },
  { municipio: 'Emiliano Zapata', telefono: null, porConfirmar: true },
  { municipio: 'Cuautla', telefono: null, porConfirmar: true },
  { municipio: 'Yautepec', telefono: null, porConfirmar: true },
  { municipio: 'Xochitepec', telefono: null, porConfirmar: true },
  { municipio: 'Huitzilac', telefono: null, porConfirmar: true },
]
