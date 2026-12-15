import { createApi } from '@reduxjs/toolkit/query/react'
import { ErrorApi, registrarErrorApi } from '../services/mensajes.js'
import { obtenerJSON } from '../services/rest/clienteRest.js'
import {
  esquemaGeneros, esquemaLibro, esquemaLibrosDeGenero, esquemaResumen, esquemaUsuario, esquemaUsuarios,
} from './esquemas.js'

/** RTK Query guarda los errores en el store, que exige datos serializables: un objeto simple, no el ErrorApi. */
const aObjetoSimple = (error) => ({ tipo: error.tipo, status: error.status, mensaje: error.message })

/**
 * El baseQuery de RTK Query usa el cliente REST heredado (obtenerJSON) para conservar sus tipos de error:
 * servidor, red, no-encontrado, sin-servicio y respuesta (ver services/mensajes.js).
 * args: la ruta ('api/generos') o { ruta, params }.
 */
export async function baseQueryRest(args, { signal }) {
  const { ruta, params } = typeof args === 'string' ? { ruta: args } : args
  try {
    return { data: await obtenerJSON(ruta, { params, signal }) }
  } catch (error) {
    // Una petición abortada (promesa.abort() de RTK Query) no es una falla para la persona. Desmontar una
    // vista no aborta: solo deja de escuchar, y la respuesta igual queda en la caché
    if (error.name === 'AbortError') return { error: { tipo: 'cancelada' } }
    registrarErrorApi(`pedir ${ruta}`, error)
    return { error: aObjetoSimple(error) }
  }
}

/** El catálogo muestra como máximo 10 libros por género (el servidor tampoco entrega más). */
export const LIMITE_LIBROS_POR_GENERO = 10

/**
 * Cuánto quedan en la caché los datos que ninguna vista está usando: 5 minutos (el valor por defecto
 * de RTK Query es 60 s). La biblioteca es de solo lectura y cada respuesta pesa pocos kB (10 libros
 * como máximo), así que volver al catálogo o a un género ya visto responde al tiro, sin otra petición
 * ni esqueleto de carga; pasado ese tiempo se borran y la memoria no crece con la sesión.
 */
export const SEGUNDOS_EN_CACHE = 300

/** Los argumentos de una petición: la ruta y sus parámetros, con ?simular= del modo demostración. */
const pedido = (ruta, { simular } = {}, params = {}) => ({ ruta, params: { ...params, simular } })

/**
 * La API REST de la biblioteca en Redux (RTK Query): caché, deduplicación y estados de carga.
 * Cada respuesta se valida con su responseSchema (store/esquemas.js). Una forma inesperada no se
 * lanza como excepción (RTK la escribiría con console.error): catchSchemaFailure la convierte en el
 * error de tipo respuesta, como los demás, y onSchemaFailure la registra una sola vez.
 * La validación corre también en producción: skipSchemaValidation queda en su valor por defecto.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryRest,
  keepUnusedDataFor: SEGUNDOS_EN_CACHE,
  onSchemaFailure: (error, { endpoint }) => registrarErrorApi(`validar ${endpoint}`, new ErrorApi('respuesta', { causa: error })),
  catchSchemaFailure: () => aObjetoSimple(new ErrorApi('respuesta')),
  endpoints: (build) => ({
    generos: build.query({ query: (arg) => pedido('api/generos', arg), responseSchema: esquemaGeneros }),
    librosDeGenero: build.query({
      query: ({ generoId, ...arg }) => pedido('api/libros', arg, { genero: generoId, limite: LIMITE_LIBROS_POR_GENERO }),
      responseSchema: esquemaLibrosDeGenero,
    }),
    libro: build.query({ query: ({ id, ...arg }) => pedido(`api/libros/${encodeURIComponent(id)}`, arg), responseSchema: esquemaLibro }),
    usuarios: build.query({ query: (arg) => pedido('api/usuarios', arg), responseSchema: esquemaUsuarios }),
    usuario: build.query({ query: ({ id, ...arg }) => pedido(`api/usuarios/${encodeURIComponent(id)}`, arg), responseSchema: esquemaUsuario }),
    resumen: build.query({ query: (arg) => pedido('api/resumen', arg), responseSchema: esquemaResumen }),
  }),
})

export const {
  useGenerosQuery, useLibrosDeGeneroQuery, useLibroQuery, useUsuariosQuery, useUsuarioQuery, useResumenQuery,
} = api
