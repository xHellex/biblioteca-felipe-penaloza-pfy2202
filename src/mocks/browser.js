import { setupWorker } from 'msw/browser'
import { handlers } from './handlers/index.js'

/** Worker de MSW para el navegador, con los mismos handlers que usan las pruebas de Jest. */
export const worker = setupWorker(...handlers)
