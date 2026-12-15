import Esqueleto from '../atoms/Esqueleto.jsx'

/*
 * Una tabla que en pantallas chicas pasa a tarjetas: cada fila es un bloque y cada celda muestra su
 * etiqueta. Es la misma tabla en el DOM (no dos copias): los roles explícitos conservan la tabla para
 * los lectores de pantalla aunque el CSS cambie su display, y la etiqueta de móvil es decorativa
 * (aria-hidden), porque el encabezado de la columna ya la anuncia.
 */

/** titulo: el nombre de la tabla (caption, solo para lectores de pantalla). columnas: los encabezados. */
export function Tabla({ titulo, columnas, children }) {
  return (
    <table role="table" className="block w-full md:table md:overflow-hidden md:rounded-2xl md:bg-white md:shadow-sm md:ring-1 md:ring-slate-200">
      <caption className="sr-only">{titulo}</caption>
      <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group md:bg-slate-100">
        <tr role="row">
          {columnas.map((columna) => (
            <th key={columna} role="columnheader" scope="col" className="px-4 py-3 text-left text-sm font-semibold text-slate-700">{columna}</th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="flex flex-col gap-3 md:table-row-group">
        {children}
      </tbody>
    </table>
  )
}

/** Una fila: en móvil, una tarjeta. */
export function Fila(props) {
  return <tr role="row" className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:table-row md:rounded-none md:border-t md:border-slate-200 md:p-0 md:shadow-none md:ring-0" {...props} />
}

/** Una celda con su etiqueta, que solo se ve en móvil (en escritorio la da el encabezado). */
export function Celda({ etiqueta, children }) {
  return (
    <td role="cell" className="flex flex-wrap items-baseline justify-between gap-x-3 md:table-cell md:px-4 md:py-3 md:align-top">
      <span aria-hidden="true" className="text-sm font-semibold text-slate-600 md:hidden">{etiqueta}</span>
      <span className="text-slate-900">{children}</span>
    </td>
  )
}

/** El lugar de una tabla mientras carga. */
export function EsqueletoTabla({ filas = 4 }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: filas }, (_, i) => <Esqueleto key={i} className="h-16 w-full" />)}
    </div>
  )
}
