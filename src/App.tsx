import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import NavInferior from './components/NavInferior'
import { ProveedorSesion } from './lib/auth'
import Perfil from './screens/perfil/Perfil'
import Inicio from './screens/inicio/Inicio'
import DondeVa from './screens/aprende/DondeVa'
import Recicla from './screens/recicla/Recicla'
import Participa from './screens/participa/Participa'
import NuevaPropuesta from './screens/participa/NuevaPropuesta'
import Propuesta from './screens/participa/Propuesta'
import Tablero from './screens/vigila/Tablero'

function Proximamente({ titulo }: { titulo: string }) {
  return (
    <main className="pantalla">
      <h1 className="titulo">{titulo}</h1>
      <p className="subtitulo">En construcción.</p>
    </main>
  )
}

export default function App() {
  return (
    <ProveedorSesion>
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
        <Route path="/panel" element={<Proximamente titulo="Panel" />} />
        <Route path="*" element={<Navigate to="/inicio" replace />} />
      </Routes>
      <NavInferior />
    </HashRouter>
    </ProveedorSesion>
  )
}
