import { crearHandlersGraphql } from './graphql.js'
import { crearHandlersRest } from './rest.js'

/**
 * Handlers de la API simulada, compartidos por el navegador (browser.js) y las pruebas (node.js).
 * reloj: la hora "de ahora" para las fechas y los estados de los préstamos.
 */
export const crearHandlers = ({ reloj }) => [...crearHandlersRest({ reloj }), ...crearHandlersGraphql({ reloj })]
