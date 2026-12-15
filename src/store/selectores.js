import { createSelector } from '@reduxjs/toolkit'
import { estadoPrestamo } from '../dominio/prestamos.js'

export const seleccionarGeneroId = (estado) => estado.filtros.generoId
export const seleccionarBusqueda = (estado) => estado.filtros.busqueda
export const seleccionarEstadoPrestamos = (estado) => estado.filtros.estadoPrestamos

/** Para comparar textos: sin tildes ni diéresis, en minúsculas y sin espacios en los extremos. */
export const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es').trim()

/*
 * Selectores memoizados (createSelector): con los mismos datos y los mismos filtros devuelven la
 * misma lista, así un componente no vuelve a renderizar cuando cambia otra parte del store.
 * Los datos (libros, préstamos) llegan como argumento desde RTK Query o Apollo.
 */

/** Los libros cuyo título o autor contiene la búsqueda. Uso: useSelector((s) => seleccionarLibrosFiltrados(s, libros)). */
export const seleccionarLibrosFiltrados = createSelector(
  [(_estado, libros) => libros, seleccionarBusqueda],
  (libros = [], busqueda) => {
    const buscado = normalizar(busqueda)
    return libros.filter((libro) => [libro.titulo, libro.autor].some((texto) => normalizar(texto).includes(buscado)))
  },
)

const ESTADO_DEL_FILTRO = { activos: 'activo', atrasados: 'atrasado' }

/**
 * Los préstamos con su estado (activo, atrasado o devuelto) según el reloj, filtrados por el estado
 * elegido. ahora tiene que ser estable entre renderizados (por ejemplo, con useState) para que la
 * memoización sirva.
 */
export const seleccionarPrestamosFiltrados = createSelector(
  [(_estado, prestamos) => prestamos, (_estado, _prestamos, ahora) => ahora, seleccionarEstadoPrestamos],
  (prestamos = [], ahora, filtro) => prestamos
    .map((prestamo) => ({ ...prestamo, estado: estadoPrestamo(prestamo, ahora) }))
    .filter((prestamo) => filtro === 'todos' || prestamo.estado === ESTADO_DEL_FILTRO[filtro]),
)
