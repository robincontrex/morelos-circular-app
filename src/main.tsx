import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import App from './App'
import './lib/instalar'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
