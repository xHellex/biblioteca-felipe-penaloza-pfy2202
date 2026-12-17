import { Link } from 'react-router'
import Insignia from '../atoms/Insignia.jsx'
import MensajeEstado from '../molecules/MensajeEstado.jsx'

/**
 * Los datos de un libro (género, autor, ISBN y año) o, mientras no están, el estado de su consulta REST.
 * genero puede faltar mientras llega la lista de géneros: entonces no se muestra la insignia.
 */
export default function FichaLibro({ libro, genero, consulta }) {
  return (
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
        <MensajeEstado consulta={consulta} textoCargando="Cargando los datos del libro…">
          <Link to="/libros" className="btn btn-secundario">Ver el catálogo</Link>
        </MensajeEstado>
      )}
    </section>
  )
}
