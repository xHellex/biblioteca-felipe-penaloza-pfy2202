import { useContext, useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { NavegacionContext } from '../templates/navegacion.js'

/**
 * El <h1> de cada página. Rutas accesibles: al llegar a una página navegando (no en la primera carga),
 * el foco va al título, para que los lectores de pantalla anuncien la página nueva. Lo hace el título al
 * montarse, porque con React.lazy la página puede llegar después del cambio de ruta.
 */
export default function TituloPagina({ children }) {
  const navego = useContext(NavegacionContext)
  const { pathname } = useLocation()
  const ref = useRef(null)

  useEffect(() => {
    if (navego) ref.current.focus()
  }, [navego, pathname])

  return <h1 ref={ref} tabIndex={-1} className="text-3xl font-bold text-biblio-900">{children}</h1>
}
