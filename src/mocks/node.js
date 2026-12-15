import { setupServer } from 'msw/node'
import { crearHandlers } from './handlers/index.js'

/**
 * En las pruebas de Jest la biblioteca vive el 11 de diciembre de 2030 al mediodía en Chile: las fechas
 * de los préstamos y los atrasos no dependen del día en que se corran. Las pruebas de Cypress usan la
 * misma fecha con cy.clock (cypress/fixtures/reloj.json).
 */
export const AHORA_PRUEBAS = new Date('2030-12-11T15:00:00Z')

/** Servidor MSW para las pruebas en Node (Jest), con los mismos handlers del navegador. */
export const servidor = setupServer(...crearHandlers({ reloj: () => AHORA_PRUEBAS }))
