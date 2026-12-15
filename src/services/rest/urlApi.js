import { BASE_URL } from '../../config/entorno.js'

/**
 * URL absoluta de la API a partir de la ruta base del sitio y su origen.
 * La API cuelga de la base ("/" en desarrollo, "/<repositorio>/" en GitHub Pages).
 * Sin la barra final, new URL() descartaría el último segmento de la ruta base.
 */
export function resolverBaseApi(base, origen) {
  const conBarra = base.endsWith('/') ? base : `${base}/`
  return new URL(conBarra, origen).href
}

/** Base de la API del sitio en el que corre la app. */
export const BASE_API = resolverBaseApi(BASE_URL, globalThis.location.origin)

/** URL de un recurso de la API; los parámetros vacíos no se envían. */
export function urlApi(ruta, params = {}, base = BASE_API) {
  const url = new URL(ruta, base)
  for (const [clave, valor] of Object.entries(params)) {
    if (valor) url.searchParams.set(clave, valor)
  }
  return url.href
}

/** El basename de React Router: la ruta base sin la barra final ("/" en la raíz del sitio). */
export const rutaBaseRouter = (base) => base.replace(/\/$/, '') || '/'
