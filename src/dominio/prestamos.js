import { hoyEnChile } from './fechas.js'

/**
 * El estado de un préstamo según la hora "de ahora" (reloj inyectado):
 * - 'devuelto' si el libro ya volvió (aunque haya vuelto tarde);
 * - 'atrasado' si no ha vuelto y la fecha prevista es anterior a hoy en Chile (el día que vence no cuenta);
 * - 'activo' en otro caso.
 */
export function estadoPrestamo({ fechaDevolucionPrevista, fechaDevuelto }, ahora) {
  if (fechaDevuelto) return 'devuelto'
  return fechaDevolucionPrevista < hoyEnChile(ahora) ? 'atrasado' : 'activo'
}
