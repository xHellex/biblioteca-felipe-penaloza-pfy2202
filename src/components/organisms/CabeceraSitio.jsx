import { Link, NavLink } from 'react-router'
import { useRutaCatalogo } from '../../hooks/usePagina.js'
import Icono from '../atoms/Icono.jsx'

const enlace = ({ isActive }) => `inline-flex min-h-11 items-center rounded-lg px-3 font-semibold ${isActive ? 'bg-biblio-700 text-white' : 'text-biblio-900 hover:bg-biblio-50'}`

/** La cabecera con el nombre de la biblioteca y el menú principal (marca la página actual con aria-current). */
export default function CabeceraSitio() {
  const rutaCatalogo = useRutaCatalogo()
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-lg font-bold text-biblio-900">
          <Icono nombre="libro" className="size-6" />
          Lecturas para Todos
        </Link>
        <nav aria-label="Principal">
          <ul className="flex flex-wrap gap-1">
            <li><NavLink to="/" end className={enlace}>Inicio</NavLink></li>
            <li><NavLink to={rutaCatalogo} className={enlace}>Catálogo</NavLink></li>
            <li><NavLink to="/usuarios" className={enlace}>Personas</NavLink></li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
