import { Link } from 'react-router'
import TituloPagina from '../components/atoms/TituloPagina.jsx'
import { useTituloPagina } from '../hooks/usePagina.js'

/** La página de una ruta que no existe (404). */
export default function PaginaNoEncontrada() {
  useTituloPagina('Página no encontrada')
  return (
    <>
      <TituloPagina>Página no encontrada</TituloPagina>
      <p className="text-slate-700">La dirección no corresponde a ninguna página de la biblioteca.</p>
      <Link to="/" className="btn btn-primario self-start">Ir al inicio</Link>
    </>
  )
}
