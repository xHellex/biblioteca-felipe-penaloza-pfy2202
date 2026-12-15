import { CombinedGraphQLErrors, ServerError, ServerParseError } from '@apollo/client/errors'
import { ErrorApi } from '../services/mensajes.js'

/**
 * Traduce un error de Apollo Client 4 a los tipos de la tabla de mensajes (los mismos de REST),
 * para que la interfaz muestre un único formato de mensaje y la misma regla de Reintentar.
 */
export function traducirErrorGraphql(error) {
  // El servidor respondió, pero con { errors: [...] }
  if (CombinedGraphQLErrors.is(error)) {
    return new ErrorApi('servidor', { mensaje: error.errors[0]?.message, causa: error })
  }
  // Status HTTP distinto de 2xx. En Pages sin el Service Worker, /graphql no existe (404) o no acepta POST (405)
  if (ServerError.is(error)) {
    const { statusCode } = error
    let tipo = 'respuesta'
    if (statusCode === 404 || statusCode === 405) tipo = 'sin-servicio'
    else if (statusCode >= 500) tipo = 'servidor'
    return new ErrorApi(tipo, { status: statusCode, causa: error })
  }
  // El cuerpo no era JSON. Si es HTML, es el index.html: la API simulada no respondió
  if (ServerParseError.is(error)) {
    const tipo = error.response.headers.get('content-type')?.includes('text/html') ? 'sin-servicio' : 'respuesta'
    return new ErrorApi(tipo, { status: error.statusCode, causa: error })
  }
  // Fetch rechazado: la petición no llegó
  return new ErrorApi('red', { causa: error })
}
