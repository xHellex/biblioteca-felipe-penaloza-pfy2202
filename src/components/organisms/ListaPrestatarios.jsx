import { Link } from 'react-router'
import { TIPOS_USUARIO, textoCopias } from '../../utils/formato.js'
import EstadoPrestamo from '../atoms/EstadoPrestamo.jsx'
import Fecha from '../atoms/Fecha.jsx'
import MensajeEstado from '../molecules/MensajeEstado.jsx'
import { Celda, Fila, Tabla } from '../molecules/Tabla.jsx'

const COLUMNAS = ['Persona', 'Tipo', 'Prestado', 'Devolución prevista', 'Estado']

/** RF2: las copias de un libro y quién tiene cada copia prestada. */
export default function ListaPrestatarios({ libro }) {
  const { copiasTotales, copiasDisponibles, prestamosActivos } = libro
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg font-semibold">{textoCopias(copiasDisponibles, copiasTotales)}</p>
      {prestamosActivos.length === 0 ? (
        <MensajeEstado vacio textoVacio={{ titulo: 'Nadie tiene este libro ahora', detalle: 'Todas sus copias están en la biblioteca.' }} />
      ) : (
        <Tabla titulo="Quién tiene el libro" columnas={COLUMNAS}>
          {prestamosActivos.map(({ id, estado, fechaPrestamo, fechaDevolucionPrevista, usuario }) => (
            <Fila key={id} data-testid="fila-prestatario">
              <Celda etiqueta={COLUMNAS[0]}>
                <Link to={`/usuarios/${usuario.id}`} className="font-semibold text-biblio-900 hover:underline">{usuario.nombre}</Link>
              </Celda>
              <Celda etiqueta={COLUMNAS[1]}>{TIPOS_USUARIO[usuario.tipo]}</Celda>
              <Celda etiqueta={COLUMNAS[2]}><Fecha valor={fechaPrestamo} /></Celda>
              <Celda etiqueta={COLUMNAS[3]}><Fecha valor={fechaDevolucionPrevista} /></Celda>
              <Celda etiqueta={COLUMNAS[4]}><EstadoPrestamo estado={estado} /></Celda>
            </Fila>
          ))}
        </Tabla>
      )}
    </div>
  )
}
