import { registrarFallo } from '../utils/registro.js'

/*
 * Tabla única de errores de la app (REST y GraphQL).
 * - titulo, detalle y sugerencia: lo que ve la persona, sin términos técnicos (una prueba lo revisa).
 * - ayudaTecnica: para diagnosticar; solo va al registro (registrarErrorApi), nunca a la pantalla.
 * - permiteReintento: la regla de Reintentar vive aquí, no en cada componente.
 */
export const MENSAJES = {
  'no-encontrado': {
    titulo: 'No encontramos lo que buscas',
    detalle: 'El libro o la persona que buscas no existe o ya no está en la biblioteca.',
    sugerencia: 'Revisa el enlace o vuelve al catálogo.',
    ayudaTecnica: 'La API respondió 404 con un mensaje: el recurso no existe. Reintentar no lo arregla.',
    permiteReintento: false,
  },
  servidor: {
    titulo: 'El servicio tuvo un problema',
    detalle: 'No pudimos cargar la información en este momento.',
    sugerencia: 'Suele ser algo momentáneo: vuelve a intentarlo en unos segundos.',
    ayudaTecnica: 'La API respondió 5xx, o GraphQL respondió con errors.',
    permiteReintento: true,
  },
  red: {
    titulo: 'Sin conexión',
    detalle: 'No pudimos comunicarnos con el servicio.',
    sugerencia: 'Revisa tu conexión a internet y vuelve a intentarlo.',
    ayudaTecnica: 'fetch fue rechazado: la petición no llegó (red caída o servidor apagado).',
    permiteReintento: true,
  },
  'sin-servicio': {
    titulo: 'La biblioteca no terminó de cargar',
    detalle: 'Una parte de la aplicación no está lista.',
    sugerencia: 'Recarga la página para que termine de cargar.',
    ayudaTecnica: 'Un 404 sin JSON (del hosting) o un 200 en HTML (el index.html): el Service Worker de MSW no interceptó la petición. '
      + 'Recarga la página o revisa que "Bypass for network" esté desmarcado en DevTools > Application > Service Workers.',
    permiteReintento: false,
  },
  respuesta: {
    titulo: 'Recibimos información incompleta',
    detalle: 'La información que llegó no tiene el formato esperado.',
    sugerencia: 'Vuelve más tarde: intentarlo de nuevo ahora daría el mismo resultado.',
    ayudaTecnica: 'La respuesta no es JSON o no tiene la forma esperada (validación del servicio), o es un 4xx distinto de 404.',
    permiteReintento: false,
  },
}

/** Error de una petición. tipo: una clave de MENSAJES. */
export class ErrorApi extends Error {
  constructor(tipo, { status, mensaje, causa } = {}) {
    super(mensaje ?? MENSAJES[tipo].detalle, { cause: causa })
    this.name = 'ErrorApi'
    this.tipo = tipo
    this.status = status
  }
}

/** Solo los errores de red y de servidor se pueden arreglar reintentando. */
export const permiteReintento = (error) => MENSAJES[error.tipo]?.permiteReintento === true

/** Registra un error con su ayuda técnica (solo en desarrollo; ver registrarFallo). */
export function registrarErrorApi(contexto, error) {
  const ayuda = MENSAJES[error.tipo]?.ayudaTecnica
  registrarFallo(ayuda ? `${contexto}: ${ayuda}` : contexto, error)
}
