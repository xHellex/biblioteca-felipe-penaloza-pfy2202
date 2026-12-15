import { MODO } from '../config/entorno.js'

/**
 * Registra un fallo esperado sin mostrárselo a la persona: en desarrollo queda en la consola
 * como aviso, para diagnosticarlo; en producción y en las pruebas no escribe nada.
 * Reemplaza los catch vacíos (feedback de S7): un fallo nunca se silencia sin dejar rastro.
 */
export function registrarFallo(contexto, error, { modo = MODO, consola = console } = {}) {
  if (modo === 'development') consola.warn(`[Biblioteca] ${contexto}`, error)
}
