import { createSelector } from '@reduxjs/toolkit'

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

// "Al día" son los préstamos activos dentro del plazo; los atrasados tienen su propia opción
const ESTADO_DEL_FILTRO = { alDia: 'activo', atrasados: 'atrasado' }

/** Cuántos préstamos muestra cada opción del filtro (los devueltos solo cuentan en "todos"). */
export const contarPorFiltro = (prestamos) => ({
  todos: prestamos.length,
  alDia: prestamos.filter((prestamo) => prestamo.estado === ESTADO_DEL_FILTRO.alDia).length,
  atrasados: prestamos.filter((prestamo) => prestamo.estado === ESTADO_DEL_FILTRO.atrasados).length,
})

/**
 * Los préstamos filtrados por el estado elegido (todos, al día o atrasados). El estado de cada
 * préstamo lo calcula la API con estadoPrestamo y su reloj: la interfaz no recalcula fechas, así
 * hay una sola fuente y la app no necesita un reloj propio.
 */
export const seleccionarPrestamosFiltrados = createSelector(
  [(_estado, prestamos) => prestamos, seleccionarEstadoPrestamos],
  (prestamos = [], filtro) => prestamos.filter((prestamo) => filtro === 'todos' || prestamo.estado === ESTADO_DEL_FILTRO[filtro]),
)
