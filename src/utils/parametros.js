/**
 * Los parámetros de la URL con uno cambiado, sobre una copia: los recibidos no se modifican.
 * Un valor vacío quita el parámetro. Ninguna regla de lint detecta previos.set(...) (ver README).
 */
export function conParametro(previos, clave, valor) {
  const siguientes = new URLSearchParams(previos)
  if (valor) siguientes.set(clave, valor)
  else siguientes.delete(clave)
  return siguientes
}
