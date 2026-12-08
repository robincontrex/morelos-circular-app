import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import NavInferior from './components/NavInferior'
import { ProveedorSesion } from './lib/auth'
import Perfil from './screens/perfil/Perfil'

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
        <Route path="/inicio" element={<Proximamente titulo="Inicio" />} />
        <Route path="/aprende" element={<Proximamente titulo="Aprende" />} />
        <Route path="/recicla" element={<Proximamente titulo="Recicla" />} />
        <Route path="/participa" element={<Proximamente titulo="Participa" />} />
        <Route path="/vigila" element={<Proximamente titulo="Vigila" />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/panel" element={<Proximamente titulo="Panel" />} />
        <Route path="*" element={<Navigate to="/inicio" replace />} />
      </Routes>
      <NavInferior />
    </HashRouter>
    </ProveedorSesion>
  )
}
