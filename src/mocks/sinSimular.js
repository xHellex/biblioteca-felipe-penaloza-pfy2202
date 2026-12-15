/** Indica si la URL es de la API de la app: REST (…/api/…) o GraphQL (…/graphql), con cualquier ruta base. */
function esDeLaApi(url) {
  const { pathname } = new URL(url)
  return pathname.includes('/api/') || pathname.endsWith('/graphql')
}

/**
 * Qué hace MSW con una petición que ningún handler simula (onUnhandledRequest).
 * - En desarrollo avisa solo si la petición es a la API: así se nota un endpoint sin simular,
 *   sin llenar la consola con los archivos que sirve Vite (módulos, dependencias, estilos).
 * - En producción deja pasar todo en silencio.
 * Las pruebas de Jest usan 'error' (test/setup.js): ahí cualquier petición sin simular falla.
 */
export function manejarSinSimular(modo) {
  if (modo !== 'development') return 'bypass'
  return (request, print) => {
    if (esDeLaApi(request.url)) print.warning()
  }
}
