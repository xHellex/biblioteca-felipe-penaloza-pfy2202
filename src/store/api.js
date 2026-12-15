import { createApi } from '@reduxjs/toolkit/query/react'
import { registrarErrorApi } from '../services/mensajes.js'
import { obtenerJSON } from '../services/rest/clienteRest.js'

/**
 * El baseQuery de RTK Query usa el cliente REST heredado (obtenerJSON) para conservar sus tipos de error:
 * servidor, red, no-encontrado, sin-servicio y respuesta (ver services/mensajes.js).
 * args: la ruta ('api/generos') o { ruta, params }.
 * RTK Query guarda los errores en el store: se devuelve un objeto simple, no el ErrorApi.
 */
export async function baseQueryRest(args, { signal }) {
  const { ruta, params } = typeof args === 'string' ? { ruta: args } : args
  try {
    return { data: await obtenerJSON(ruta, { params, signal }) }
  } catch (error) {
    // Salir de la vista o cambiar de recurso cancela la petición: no es una falla para la persona
    if (error.name === 'AbortError') return { error: { tipo: 'cancelada' } }
    registrarErrorApi(`pedir ${ruta}`, error)
    return { error: { tipo: error.tipo, status: error.status, mensaje: error.message } }
  }
}

/**
 * La API REST de la biblioteca en Redux (RTK Query): caché, deduplicación, estados de carga y cancelación.
 * Los endpoints se agregan con api.injectEndpoints (paso B5).
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryRest,
  endpoints: () => ({}),
})
