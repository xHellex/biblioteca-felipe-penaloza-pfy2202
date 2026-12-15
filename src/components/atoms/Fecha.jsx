import { formatearFecha } from '../../utils/formato.js'

/** Un día 'YYYY-MM-DD' en formato chileno, con la fecha ISO en <time> para el navegador y los lectores. */
export default function Fecha({ valor }) {
  return <time dateTime={valor}>{formatearFecha(valor)}</time>
}
