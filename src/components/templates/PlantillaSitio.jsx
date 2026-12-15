import { Suspense, useState } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import { conParametro } from '../../utils/parametros.js'
import CabeceraSitio from '../organisms/CabeceraSitio.jsx'
import PieSitio from '../organisms/PieSitio.jsx'
import { NavegacionContext } from './navegacion.js'

// Lo que se está simulando, en palabras de la persona (el valor de ?simular= es técnico)
const SIMULACIONES = {
  servidor: 'el servicio caído',
  red: 'sin conexión',
  forma: 'información incompleta',
  graphql: 'los préstamos sin servicio',
}

/**
 * Estructura común de todas las rutas: salto al contenido, cabecera, aviso del modo demostración,
 * la página y el pie. Cada página se carga aparte (React.lazy): el Suspense está aquí, dentro de la
 * plantilla, así la cabecera y el menú se ven mientras llega la página.
 */
export default function PlantillaSitio() {
  const [parametros] = useSearchParams()
  const { pathname } = useLocation()
  const simular = parametros.get('simular')
  const sinSimular = conParametro(parametros, 'simular', '')
  // Desde la primera navegación, el título de cada página nueva recibe el foco (TituloPagina)
  const [rutaInicial] = useState(pathname)
  const [navego, setNavego] = useState(false)
  if (!navego && pathname !== rutaInicial) setNavego(true)

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only z-50 rounded-lg bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Saltar al contenido
      </a>
      <CabeceraSitio />
      {simular && (
        <p className="flex flex-wrap items-center justify-center gap-x-3 bg-amber-200 px-4 py-2 text-center text-sm font-semibold text-slate-900">
          Modo demostración: se simula {SIMULACIONES[simular] ?? 'una falla'}.
          <Link to={{ pathname, search: sinSimular.toString() }} className="inline-flex min-h-11 items-center underline">
            Salir del modo demostración
          </Link>
        </p>
      )}
      <main id="contenido" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
        <NavegacionContext value={navego}>
          <Suspense fallback={<output className="text-sm font-semibold text-slate-600">Cargando página…</output>}>
            <Outlet />
          </Suspense>
        </NavegacionContext>
      </main>
      <PieSitio />
    </div>
  )
}
