import { BASE_URL, MODO } from './entorno.js'

// En Jest, import.meta.env lo pone el plugin de babel.config.cjs (solo para pruebas) con estos valores
test('entorno.js entrega la base del sitio y el modo leídos de import.meta.env', () => {
  expect(BASE_URL).toBe('/')
  expect(MODO).toBe('test')
})
