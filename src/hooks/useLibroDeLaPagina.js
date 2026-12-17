import { useLocation } from 'react-router'
import { useGenerosQuery, useLibroQuery } from '../store/api.js'
import { consultaRest, useModoDemostracion } from './usePagina.js'

/**
 * El libro de la página de un libro (RF2) y lo que se calcula con él: su género, el título y la ruta de vuelta.
 * - El libro sale de la tarjeta del catálogo (location.state, sin pedir nada) o de REST con un enlace directo.
 *   El state vive en el historial y sobrevive a la recarga: solo se usa si es de este libro.
 * - "Volver al catálogo" lleva al género del libro, no al de Redux, que se vacía al recargar.
 * - El nombre del género sale de la lista de géneros (caché de RTK Query).
 * @returns {{ libro, genero, consulta, titulo: string, rutaCatalogo: string, noExiste: boolean }}
 */
export function useLibroDeLaPagina(id) {
  const { state } = useLocation()
  const modo = useModoDemostracion()
  const desdeCatalogo = state?.libro?.id === id ? state.libro : null
  const libroRest = useLibroQuery({ id, simular: modo.rest }, { skip: Boolean(desdeCatalogo) })
  const consulta = consultaRest(libroRest)
  const libro = desdeCatalogo ?? libroRest.data
  const { data: generos } = useGenerosQuery({ simular: modo.rest })

  return {
    libro,
    genero: generos?.find((genero) => genero.id === libro?.generoId),
    consulta,
    titulo: libro?.titulo ?? (consulta.error ? 'Libro' : 'Cargando libro…'),
    rutaCatalogo: libro ? `/libros?genero=${encodeURIComponent(libro.generoId)}` : '/libros',
    noExiste: consulta.error?.tipo === 'no-encontrado',
  }
}
