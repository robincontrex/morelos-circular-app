import * as maplibregl from 'maplibre-gl'
import urlWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

// Vite pre-empaqueta maplibre y rompe la ruta de su worker; se la damos explícita.
maplibregl.setWorkerUrl(urlWorker)

export const ESTILO_MAPA = 'https://tiles.openfreemap.org/styles/liberty'
export { maplibregl }
