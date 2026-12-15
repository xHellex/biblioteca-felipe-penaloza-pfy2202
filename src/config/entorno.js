/*
 * Único módulo que lee import.meta.env (variables de Vite). Solo lecturas, sin lógica:
 * lo que se calcule a partir de estos valores va en una función con prueba que los reciba.
 * Jest no entiende import.meta: en las pruebas se usa test/entorno.jest.js.
 */

/** Base del sitio: "/" en desarrollo; "/<repositorio>/" si se publica bajo una subruta. */
export const BASE_URL = import.meta.env.BASE_URL

/** "development", "production" o "test". */
export const MODO = import.meta.env.MODE
