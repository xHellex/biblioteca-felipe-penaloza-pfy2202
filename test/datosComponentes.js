/** Datos de ejemplo para las pruebas de los componentes (forma de las respuestas REST y GraphQL). */
export const libro = { id: 'el-hobbit', generoId: 'fantasia', titulo: 'El hobbit', autor: 'J. R. R. Tolkien', isbn: '9789560000019', anio: 1937, copiasTotales: 5, copiasPrestadas: 3, copiasDisponibles: 2 }
const libroCorto = { id: 'tala', titulo: 'Tala', autor: 'Gabriela Mistral', isbn: '9789560000347' }
export const prestamos = [
  { id: 'p-1', estado: 'activo', fechaPrestamo: '2030-12-01', fechaDevolucionPrevista: '2030-12-15', fechaDevuelto: null, libro: libroCorto },
  { id: 'p-2', estado: 'atrasado', fechaPrestamo: '2030-11-01', fechaDevolucionPrevista: '2030-11-15', fechaDevuelto: null, libro: { ...libroCorto, id: 'altazor', titulo: 'Altazor', autor: 'Vicente Huidobro' } },
  { id: 'p-3', estado: 'devuelto', fechaPrestamo: '2030-10-01', fechaDevolucionPrevista: '2030-10-15', fechaDevuelto: '2030-10-20', libro: { ...libroCorto, id: 'desolacion', titulo: 'Desolación' } },
]
export const libroConPrestatarios = {
  id: 'cien-anios-de-soledad', titulo: 'Cien años de soledad', copiasTotales: 2, copiasPrestadas: 2, copiasDisponibles: 0,
  prestamosActivos: [
    { id: 'p-2', estado: 'atrasado', fechaPrestamo: '2030-11-21', fechaDevolucionPrevista: '2030-12-05', usuario: { id: 'u-01', nombre: 'María José Fuentes', tipo: 'estudiante' } },
    { id: 'p-5', estado: 'activo', fechaPrestamo: '2030-12-06', fechaDevolucionPrevista: '2030-12-20', usuario: { id: 'u-02', nombre: 'Tomás Rivera', tipo: 'docente' } },
  ],
}
export const usuarios = [
  { id: 'u-01', nombre: 'María José Fuentes', tipo: 'estudiante', prestamosSinDevolver: 2, prestamosAtrasados: 1 },
  { id: 'u-12', nombre: 'Ignacio Vega', tipo: 'comunidad', prestamosSinDevolver: 0, prestamosAtrasados: 0 },
]
export const resumen = { fecha: '2030-12-11', totalLibros: 40, totalCopias: 81, copiasPrestadas: 24, prestamosAtrasados: 7, totalUsuarios: 12 }
