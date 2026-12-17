import { Link, useParams } from 'react-router'
import TituloPagina from '../components/atoms/TituloPagina.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import { EsqueletoTabla } from '../components/molecules/Tabla.jsx'
import FichaLibro from '../components/organisms/FichaLibro.jsx'
import ListaPrestatarios from '../components/organisms/ListaPrestatarios.jsx'
import { usePrestatariosDeLibro } from '../hooks/useConsultaGraphql.js'
import { useLibroDeLaPagina } from '../hooks/useLibroDeLaPagina.js'
import { useModoDemostracion, useTituloPagina } from '../hooks/usePagina.js'

/**
 * RF2: un libro, sus copias y quién lo tiene. La página solo compone: el libro y su género salen de
 * useLibroDeLaPagina (REST o la tarjeta del catálogo) y los prestatarios, de GraphQL. Cada parte carga
 * y falla por separado.
 */
export default function PaginaLibro() {
  const { id } = useParams()
  const modo = useModoDemostracion()
  const { libro, genero, consulta, titulo, rutaCatalogo, noExiste } = useLibroDeLaPagina(id)
  const prestatarios = usePrestatariosDeLibro(id, { simular: modo.graphql })
  useTituloPagina(titulo)

  return (
    <>
      <Link to={rutaCatalogo} className="inline-flex min-h-11 items-center self-start font-semibold text-biblio-900 hover:underline">Volver al catálogo</Link>
      <TituloPagina>{titulo}</TituloPagina>
      <FichaLibro libro={libro} genero={genero} consulta={consulta} />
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
