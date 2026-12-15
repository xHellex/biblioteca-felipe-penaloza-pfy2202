import { crearHandlersRest } from './rest.js'

/**
 * Handlers de la API simulada, compartidos por el navegador (browser.js) y las pruebas (node.js).
 * reloj: la hora "de ahora" para las fechas de los préstamos. Los de GraphQL se agregan en el paso B6.
 */
export const crearHandlers = ({ reloj }) => [...crearHandlersRest({ reloj })]
