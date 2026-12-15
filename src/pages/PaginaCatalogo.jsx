import { useDispatch, useSelector } from 'react-redux'
import Boton from '../components/atoms/Boton.jsx'
import CampoBusqueda from '../components/molecules/CampoBusqueda.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import SelectorGenero from '../components/molecules/SelectorGenero.jsx'
import CatalogoGenero, { EsqueletoCatalogo } from '../components/organisms/CatalogoGenero.jsx'
import TituloPagina from '../components/atoms/TituloPagina.jsx'
import { useGeneroEnUrl } from '../hooks/useGeneroEnUrl.js'
import { consultaRest, useModoDemostracion, useTituloPagina } from '../hooks/usePagina.js'
import { useGenerosQuery, useLibrosDeGeneroQuery } from '../store/api.js'
import { busquedaCambiada } from '../store/filtrosSlice.js'
import { seleccionarBusqueda, seleccionarLibrosFiltrados } from '../store/selectores.js'

/** RF2: el catálogo por género (Redux y la URL), hasta 10 libros con sus copias, y la búsqueda. */
export default function PaginaCatalogo() {
  useTituloPagina('Catálogo')
  const dispatch = useDispatch()
  const { rest: simular } = useModoDemostracion()
  const [generoId, elegirGenero] = useGeneroEnUrl()
  const busqueda = useSelector(seleccionarBusqueda)
  const generos = useGenerosQuery({ simular })
  const libros = useLibrosDeGeneroQuery({ generoId, simular }, { skip: !generoId })
  const filtrados = useSelector((estado) => seleccionarLibrosFiltrados(estado, libros.data?.libros))
  const consultaLibros = consultaRest(libros)
  const genero = generos.data?.find((g) => g.id === generoId)
  const buscar = (texto) => dispatch(busquedaCambiada(texto))

  return (
    <>
      <TituloPagina>Catálogo</TituloPagina>
      {generos.data ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectorGenero generos={generos.data} generoId={generoId} onCambiar={elegirGenero} />
          {generoId && <CampoBusqueda valor={busqueda} onCambiar={buscar} />}
        </div>
      ) : (
        <MensajeEstado consulta={consultaRest(generos)} textoCargando="Cargando géneros…" />
      )}
      {generos.data && !generoId && <p className="text-slate-700">Elige un género para ver sus libros.</p>}
      {generoId && (
        <section aria-labelledby="titulo-genero" className="flex flex-col gap-4">
          <h2 id="titulo-genero" className="text-2xl font-bold">{genero?.nombre ?? 'Libros'}</h2>
          <MensajeEstado consulta={consultaLibros} textoCargando="Cargando libros…" />
          {consultaLibros.cargando && <EsqueletoCatalogo />}
          {libros.data && !consultaLibros.error && (
            filtrados.length === 0 && libros.data.libros.length > 0 ? (
              <MensajeEstado vacio textoVacio={{ titulo: `Ningún libro coincide con "${busqueda}"`, detalle: 'Prueba con otro título o autor.' }}>
                <Boton variante="secundario" onClick={() => buscar('')}>Limpiar la búsqueda</Boton>
              </MensajeEstado>
            ) : (
              <CatalogoGenero libros={filtrados} total={libros.data.total} recibidos={libros.data.libros.length} />
            )
          )}
        </section>
      )}
    </>
  )
}
