import { setupServer } from 'msw/node'
import { handlers } from './handlers/index.js'

/** Servidor MSW para las pruebas en Node (Jest), con los mismos handlers del navegador. */
export const servidor = setupServer(...handlers)
