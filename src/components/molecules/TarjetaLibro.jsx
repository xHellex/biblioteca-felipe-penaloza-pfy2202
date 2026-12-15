import { Link } from 'react-router'
import { contar, textoCopias } from '../../utils/formato.js'
import Insignia from '../atoms/Insignia.jsx'

/** Una marca por copia: llena si está disponible. Decorativa: el texto "2 de 5 disponibles" es lo que se lee. */
function MarcasCopias({ disponibles, totales }) {
  return (
    <span aria-hidden="true" className="flex gap-1">
      {Array.from({ length: totales }, (_, i) => (
        <span key={i} className={`h-2 w-5 rounded-full ${i < disponibles ? 'bg-biblio-500' : 'bg-slate-200'}`} />
      ))}
    </span>
  )
}

/** Un libro del catálogo: título (enlace al detalle, con sus datos en location.state), autor, ISBN, año y sus copias. */
export default function TarjetaLibro({ libro }) {
  const { id, titulo, autor, isbn, anio, copiasTotales, copiasPrestadas, copiasDisponibles } = libro
  const idTitulo = `libro-${id}`
  return (
    <article data-testid="tarjeta-libro" aria-labelledby={idTitulo} className="flex h-full flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div>
        <h3 id={idTitulo} className="text-lg font-bold leading-snug">
          <Link to={`/libros/${id}`} state={{ libro }} className="text-biblio-900 hover:underline">{titulo}</Link>
        </h3>
        <p className="text-slate-700">{autor}</p>
      </div>
      <p className="text-sm text-slate-600">
        <span>ISBN {isbn}</span>
        <span aria-hidden="true"> · </span>
        <span>{anio}</span>
      </p>
      <div className="mt-auto flex flex-col gap-2">
        <p className="font-semibold text-slate-900">{textoCopias(copiasDisponibles, copiasTotales)}</p>
        <MarcasCopias disponibles={copiasDisponibles} totales={copiasTotales} />
        <p className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          {contar(copiasPrestadas, 'prestada', 'prestadas')}
          {copiasDisponibles === 0 && <Insignia tono="alerta">Sin copias disponibles</Insignia>}
        </p>
      </div>
    </article>
  )
}
