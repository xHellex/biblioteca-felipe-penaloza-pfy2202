import Esqueleto from '../atoms/Esqueleto.jsx'
import AvisoLimite from '../molecules/AvisoLimite.jsx'
import MensajeEstado from '../molecules/MensajeEstado.jsx'
import TarjetaLibro from '../molecules/TarjetaLibro.jsx'

const GRILLA = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'

/**
 * Los libros de un género: el aviso del límite y una tarjeta por libro (1, 2 o 3 columnas según el ancho).
 * recibidos: cuántos entregó la API (con una búsqueda, se muestran menos).
 */
export default function CatalogoGenero({ libros, total, recibidos = libros.length }) {
  if (libros.length === 0) {
    return <MensajeEstado vacio textoVacio={{ titulo: 'Este género no tiene libros todavía', detalle: 'Prueba con otro género del catálogo.' }} />
  }
  return (
    <div className="flex flex-col gap-4">
      <AvisoLimite mostrados={recibidos} total={total} />
      <ul aria-label="Libros" className={GRILLA}>
        {libros.map((libro) => <li key={libro.id}><TarjetaLibro libro={libro} /></li>)}
      </ul>
    </div>
  )
}

/** El lugar de las tarjetas mientras carga el género. */
export function EsqueletoCatalogo() {
  return (
    <div className={GRILLA}>
      {Array.from({ length: 6 }, (_, i) => <Esqueleto key={i} className="h-52 w-full rounded-2xl" />)}
    </div>
  )
}
