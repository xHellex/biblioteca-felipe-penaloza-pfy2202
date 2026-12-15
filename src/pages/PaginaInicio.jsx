import { Link } from 'react-router'
import TituloPagina from '../components/atoms/TituloPagina.jsx'
import { useTituloPagina } from '../hooks/usePagina.js'

/** La portada, con los accesos al catálogo y a las personas. */
export default function PaginaInicio() {
  useTituloPagina('Inicio')
  return (
    <>
      <TituloPagina>Lecturas para Todos</TituloPagina>
      <p className="max-w-2xl text-lg text-slate-700">Consulta qué libros hay en cada género, cuántas copias quedan disponibles y quién tiene cada préstamo.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/libros" className="btn btn-primario">Ver el catálogo</Link>
        <Link to="/usuarios" className="btn btn-secundario">Ver las personas registradas</Link>
      </div>
    </>
  )
}
