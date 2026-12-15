/** Aviso cuando el género tiene más libros de los que se muestran (como máximo 10 por género). */
export default function AvisoLimite({ mostrados, total }) {
  if (total <= mostrados) return null
  return (
    <p className="rounded-lg bg-biblio-50 px-4 py-3 text-sm text-biblio-900">
      <strong>Mostrando {mostrados} de {total} libros.</strong> El catálogo muestra como máximo 10 libros por género.
    </p>
  )
}
