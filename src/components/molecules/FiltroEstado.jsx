import Boton from '../atoms/Boton.jsx'

const OPCIONES = [['todos', 'Todos'], ['alDia', 'Al día'], ['atrasados', 'Atrasados']]

/**
 * El filtro de los préstamos de un usuario: botones con el elegido marcado (aria-pressed).
 * conteos (opcional): cuántos préstamos muestra cada opción, { todos, alDia, atrasados }.
 */
export default function FiltroEstado({ estado, conteos, onCambiar }) {
  return (
    <div role="group" aria-label="Mostrar préstamos" className="flex flex-wrap gap-2">
      {OPCIONES.map(([valor, texto]) => (
        <Boton key={valor} variante={valor === estado ? 'primario' : 'secundario'} aria-pressed={valor === estado} onClick={() => onCambiar(valor)}>
          {conteos ? `${texto} (${conteos[valor]})` : texto}
        </Boton>
      ))}
    </div>
  )
}
