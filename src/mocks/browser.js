import { setupWorker } from 'msw/browser'
import { crearHandlers } from './handlers/index.js'

/** Worker de MSW para el navegador, con los mismos handlers que usan las pruebas de Jest y el reloj real. */
export const worker = setupWorker(...crearHandlers({ reloj: () => new Date() }))
