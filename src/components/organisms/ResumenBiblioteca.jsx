import Fecha from '../atoms/Fecha.jsx'

/** Los totales de la biblioteca para la portada. */
export default function ResumenBiblioteca({ resumen }) {
  const totales = [
    ['Libros', resumen.totalLibros],
    ['Copias', resumen.totalCopias],
    ['Prestadas', resumen.copiasPrestadas],
    ['Atrasadas', resumen.prestamosAtrasados],
    ['Personas registradas', resumen.totalUsuarios],
  ]
  return (
    <section aria-labelledby="titulo-resumen" className="flex flex-col gap-3">
      <h2 id="titulo-resumen" className="text-xl font-bold">La biblioteca hoy</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {totales.map(([termino, valor]) => (
          <div key={termino} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <dt className="text-sm text-slate-600">{termino}</dt>
            <dd className="text-2xl font-bold text-biblio-900">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-slate-600">Datos al <Fecha valor={resumen.fecha} /></p>
    </section>
  )
}
