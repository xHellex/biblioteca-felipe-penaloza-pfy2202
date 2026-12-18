/** El cuadro para buscar en el catálogo por título o autor. */
export default function CampoBusqueda({ valor, onCambiar }) {
  return (
    <label className="flex flex-col gap-1 font-semibold">
      Buscar por título o autor
      <input type="search" name="busqueda" className="control font-normal" value={valor} onChange={(evento) => onCambiar(evento.target.value)} />
    </label>
  )
}
