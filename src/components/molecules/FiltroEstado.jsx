import Boton from '../atoms/Boton.jsx'

const OPCIONES = [['todos', 'Todos'], ['activos', 'Activos'], ['atrasados', 'Atrasados']]

/** El filtro de los préstamos de un usuario: botones con el elegido marcado (aria-pressed). */
export default function FiltroEstado({ estado, onCambiar }) {
  return (
    <div role="group" aria-label="Mostrar préstamos" className="flex flex-wrap gap-2">
      {OPCIONES.map(([valor, texto]) => (
        <Boton key={valor} variante={valor === estado ? 'primario' : 'secundario'} aria-pressed={valor === estado} onClick={() => onCambiar(valor)}>
          {texto}
        </Boton>
      ))}
    </div>
  )
}
