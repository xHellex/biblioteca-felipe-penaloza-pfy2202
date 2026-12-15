import { Link } from 'react-router'
import EstadoPrestamo from '../atoms/EstadoPrestamo.jsx'
import Fecha from '../atoms/Fecha.jsx'
import MensajeEstado from '../molecules/MensajeEstado.jsx'
import { Celda, Fila, Tabla } from '../molecules/Tabla.jsx'

const COLUMNAS = ['Libro', 'ISBN', 'Prestado', 'Devolución prevista', 'Fecha de devolución', 'Estado']

/** RF1: los préstamos de un usuario con el título, el autor, el ISBN, las fechas y el estado. */
export default function ListaPrestamos({ prestamos, textoVacio }) {
  if (prestamos.length === 0) return <MensajeEstado vacio textoVacio={textoVacio} />
  return (
    <Tabla titulo="Préstamos" columnas={COLUMNAS}>
      {prestamos.map(({ id, estado, fechaPrestamo, fechaDevolucionPrevista, fechaDevuelto, libro }) => (
        <Fila key={id} data-testid="fila-prestamo">
          <Celda etiqueta={COLUMNAS[0]}>
            <Link to={`/libros/${libro.id}`} className="font-semibold text-biblio-900 hover:underline">{libro.titulo}</Link>
            <span className="block text-sm text-slate-600">{libro.autor}</span>
          </Celda>
          <Celda etiqueta={COLUMNAS[1]}>{libro.isbn}</Celda>
          <Celda etiqueta={COLUMNAS[2]}><Fecha valor={fechaPrestamo} /></Celda>
          <Celda etiqueta={COLUMNAS[3]}><Fecha valor={fechaDevolucionPrevista} /></Celda>
          <Celda etiqueta={COLUMNAS[4]}>{fechaDevuelto ? <Fecha valor={fechaDevuelto} /> : 'Sin devolver'}</Celda>
          <Celda etiqueta={COLUMNAS[5]}><EstadoPrestamo estado={estado} /></Celda>
        </Fila>
      ))}
    </Tabla>
  )
}
