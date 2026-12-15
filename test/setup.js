import '@testing-library/jest-dom'
import { servidor } from '../src/mocks/node.js'

// El "backend" de las pruebas es MSW con los mismos handlers del navegador.
// onUnhandledRequest: 'error' → una petición sin simular hace fallar la prueba.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }))

// Una promesa rechazada sin manejar (por ejemplo, un Reintentar que vuelve a fallar) ya hace fallar
// la prueba: Jest 30 lo detecta solo. Se comprobó en S8 quitando el manejo de un reintento.
afterEach(() => {
  servidor.resetHandlers()
  // Quita las escuchas de test/escuchas.js: cada prueba cuenta solo sus peticiones
  servidor.events.removeAllListeners()
  localStorage.clear()
})
afterAll(() => servidor.close())
