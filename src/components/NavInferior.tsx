import { NavLink } from 'react-router-dom'
import { IcoAprende, IcoInicio, IcoParticipa, IcoRecicla, IcoVigila } from './Iconos'

const PESTANAS = [
  { a: '/inicio', Ico: IcoInicio, txt: 'Inicio' },
  { a: '/aprende', Ico: IcoAprende, txt: 'Aprende' },
  { a: '/recicla', Ico: IcoRecicla, txt: 'Recicla' },
  { a: '/participa', Ico: IcoParticipa, txt: 'Participa' },
  { a: '/vigila', Ico: IcoVigila, txt: 'Vigila' },
]

export default function NavInferior() {
  return (
    <nav className="nav-inferior" aria-label="Secciones">
      {PESTANAS.map(({ a, Ico, txt }) => (
        <NavLink key={a} to={a}><span className="nav-ico" aria-hidden="true"><Ico /></span>{txt}</NavLink>
      ))}
    </nav>
  )
}
