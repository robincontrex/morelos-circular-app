import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import NavInferior from './components/NavInferior'
import { ProveedorSesion } from './lib/auth'
import { ProveedorPreferencias, usePreferencias } from './lib/preferencias'
import Bienvenida from './screens/bienvenida/Bienvenida'
import Perfil from './screens/perfil/Perfil'
import Inicio from './screens/inicio/Inicio'
import DondeVa from './screens/aprende/DondeVa'
import Recicla from './screens/recicla/Recicla'
import Participa from './screens/participa/Participa'
import NuevaPropuesta from './screens/participa/NuevaPropuesta'
import Propuesta from './screens/participa/Propuesta'
import Tablero from './screens/vigila/Tablero'
import Panel from './screens/panel/Panel'
import Descargar from './screens/descargar/Descargar'

function Rutas() {
  const { bienvenidaHecha } = usePreferencias()
  // La página de descarga se abre directo, sin pasar por la bienvenida
  if (!bienvenidaHecha && !window.location.hash.startsWith('#/descargar')) return <Bienvenida />
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/inicio" replace />} />
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/aprende" element={<DondeVa />} />
        <Route path="/recicla" element={<Recicla />} />
        <Route path="/participa" element={<Participa />} />
        <Route path="/participa/nueva" element={<NuevaPropuesta />} />
        <Route path="/participa/propuesta/:id" element={<Propuesta />} />
        <Route path="/vigila" element={<Tablero />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/panel" element={<Panel />} />
        <Route path="/descargar" element={<Descargar />} />
        <Route path="*" element={<Navigate to="/inicio" replace />} />
      </Routes>
      <NavInferior />
    </HashRouter>
  )
}

export default function App() {
  return (
    <ProveedorSesion>
      <ProveedorPreferencias>
        <Rutas />
      </ProveedorPreferencias>
    </ProveedorSesion>
  )
}
