import { MODO } from '../config/entorno.js'

// Demora realista de la API simulada en el navegador, para que se vean los estados de carga; en las pruebas no se espera.
// Vive aquí y no en un handler para que REST y GraphQL no dependan uno del otro (feedback de S8, punto 3)
export const DEMORA = MODO === 'test' ? 0 : 400
