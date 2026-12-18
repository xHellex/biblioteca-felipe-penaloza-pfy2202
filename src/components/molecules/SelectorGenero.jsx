import { contar } from '../../utils/formato.js'

/** La lista de géneros del catálogo. onCambiar recibe el id elegido, o null si se vuelve a "Elige un género". */
export default function SelectorGenero({ generos, generoId, onCambiar }) {
  return (
    <label className="flex flex-col gap-1 font-semibold">
      Género
      <select name="genero" className="control font-normal" value={generoId ?? ''} onChange={(evento) => onCambiar(evento.target.value || null)}>
        <option value="">Elige un género</option>
        {generos.map(({ id, nombre, totalLibros }) => (
          <option key={id} value={id}>{`${nombre} (${contar(totalLibros, 'libro', 'libros')})`}</option>
        ))}
      </select>
    </label>
  )
}
