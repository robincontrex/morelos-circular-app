import { NavLink } from 'react-router-dom'

const PESTANAS = [
  { a: '/inicio', ico: '🏠', txt: 'Inicio' },
  { a: '/aprende', ico: '♻️', txt: 'Aprende' },
  { a: '/recicla', ico: '🔄', txt: 'Recicla' },
  { a: '/participa', ico: '📣', txt: 'Participa' },
  { a: '/vigila', ico: '👁', txt: 'Vigila' },
]

export default function NavInferior() {
  return (
    <nav className="nav-inferior vidrio" aria-label="Secciones">
      {PESTANAS.map((p) => (
        <NavLink key={p.a} to={p.a}>
          <span className="ico" aria-hidden>{p.ico}</span>
          {p.txt}
        </NavLink>
      ))}
    </nav>
  )
}
