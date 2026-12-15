import { Link, useLocation, useParams } from 'react-router'
import Insignia from '../components/atoms/Insignia.jsx'
import TituloPagina from '../components/atoms/TituloPagina.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import { EsqueletoTabla } from '../components/molecules/Tabla.jsx'
import ListaPrestatarios from '../components/organisms/ListaPrestatarios.jsx'
import { usePrestatariosDeLibro } from '../hooks/useConsultaGraphql.js'
import { consultaRest, useModoDemostracion, useTituloPagina } from '../hooks/usePagina.js'
import { useGenerosQuery, useLibroQuery } from '../store/api.js'

/**
 * RF2: un libro, sus copias y quién lo tiene. El encabezado sale de la tarjeta del catálogo
 * (location.state, sin pedir nada) o de REST con un enlace directo; los prestatarios, de GraphQL.
 * Cada parte carga y falla por separado. "Volver al catálogo" lleva al género del libro (no al de
 * Redux, que se vacía al recargar); el nombre del género sale de la lista de géneros (caché de RTK Query).
 */
export default function PaginaLibro() {
  const { id } = useParams()
  const { state } = useLocation()
  const modo = useModoDemostracion()
  // El state vive en el historial y sobrevive a la recarga: solo se usa si es de este libro
  const desdeCatalogo = state?.libro?.id === id ? state.libro : null
  const libroRest = useLibroQuery({ id, simular: modo.rest }, { skip: Boolean(desdeCatalogo) })
  const consultaLibro = consultaRest(libroRest)
  const prestatarios = usePrestatariosDeLibro(id, { simular: modo.graphql })
  const libro = desdeCatalogo ?? libroRest.data
  const { data: generos } = useGenerosQuery({ simular: modo.rest })
  const genero = generos?.find((g) => g.id === libro?.generoId)
  const rutaCatalogo = libro ? `/libros?genero=${encodeURIComponent(libro.generoId)}` : '/libros'
  const noExiste = consultaLibro.error?.tipo === 'no-encontrado'
  const titulo = libro?.titulo ?? (consultaLibro.error ? 'Libro' : 'Cargando libro…')
  useTituloPagina(titulo)

  return (
    <>
      <Link to={rutaCatalogo} className="inline-flex min-h-11 items-center self-start font-semibold text-biblio-900 hover:underline">Volver al catálogo</Link>
      <TituloPagina>{titulo}</TituloPagina>
      <section aria-label="Datos del libro" className="flex flex-col gap-1">
        {libro ? (
          <>
            {genero && (
              <p>
                <span className="sr-only">Género: </span>
                <Insignia tono="biblio">{genero.nombre}</Insignia>
              </p>
            )}
            <p className="text-lg text-slate-800">{libro.autor}</p>
            <p className="text-slate-600">ISBN {libro.isbn} · {libro.anio}</p>
          </>
        ) : (
          <MensajeEstado consulta={consultaLibro} textoCargando="Cargando los datos del libro…">
            <Link to="/libros" className="btn btn-secundario">Ver el catálogo</Link>
          </MensajeEstado>
        )}
      </section>
      {!noExiste && (
        <section aria-labelledby="titulo-prestatarios" className="flex flex-col gap-4">
          <h2 id="titulo-prestatarios" className="text-2xl font-bold">Quién tiene el libro</h2>
          <MensajeEstado consulta={prestatarios} textoCargando="Cargando préstamos…" />
          {prestatarios.cargando && <EsqueletoTabla filas={2} />}
          {prestatarios.datos && <ListaPrestatarios libro={prestatarios.datos} />}
        </section>
      )}
    </>
  )
}
