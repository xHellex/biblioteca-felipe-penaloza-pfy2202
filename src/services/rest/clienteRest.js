import { ErrorApi } from '../mensajes.js'
import { urlApi } from './urlApi.js'

/*
 * Cliente HTTP de la app. fetch NO lanza error con un 404 o un 500, solo cuando falla la red:
 * por eso se revisa response.ok a mano y cada falla se traduce a un ErrorApi.
 */

/** Lee el cuerpo como JSON; si no lo es (HTML, texto o vacío), devuelve null. */
async function leerJsonOpcional(respuesta) {
  try {
    return await respuesta.json()
  } catch {
    return null
  }
}

function tipoSegunStatus(status, cuerpo) {
  // Nuestra API responde sus 404 con JSON; un 404 sin JSON lo da el hosting (MSW no intercepta)
  if (status === 404) return cuerpo ? 'no-encontrado' : 'sin-servicio'
  if (status >= 500) return 'servidor'
  return 'respuesta'
}

/**
 * GET de un recurso JSON. Lanza ErrorApi si la red falla, el status no es 2xx o el cuerpo
 * no es JSON. Una cancelación (signal) se propaga como AbortError: no es un error para la persona.
 */
export async function obtenerJSON(ruta, { params, signal } = {}) {
  let respuesta
  try {
    respuesta = await fetch(urlApi(ruta, params), { signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ErrorApi('red', { causa: error })
  }

  if (!respuesta.ok) {
    const cuerpo = await leerJsonOpcional(respuesta)
    throw new ErrorApi(tipoSegunStatus(respuesta.status, cuerpo), { status: respuesta.status, mensaje: cuerpo?.mensaje })
  }

  try {
    return await respuesta.json()
  } catch (error) {
    if (error.name === 'AbortError') throw error
    // Un 200 en HTML es el index.html: la API simulada no respondió (por ejemplo, tras una recarga forzada)
    const tipo = respuesta.headers.get('content-type')?.includes('text/html') ? 'sin-servicio' : 'respuesta'
    throw new ErrorApi(tipo, { status: respuesta.status, causa: error })
  }
}
