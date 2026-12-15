/**
 * Las copias de un libro a partir de sus préstamos: prestadas son las que no han vuelto (activas o
 * atrasadas). Las disponibles nunca son negativas; que los datos no tengan más préstamos que copias
 * lo revisa una prueba de los datos del mock.
 */
export function resumenCopias(copiasTotales, prestamos) {
  const copiasPrestadas = prestamos.filter((prestamo) => !prestamo.fechaDevuelto).length
  return { copiasTotales, copiasPrestadas, copiasDisponibles: Math.max(0, copiasTotales - copiasPrestadas) }
}
