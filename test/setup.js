import '@testing-library/jest-dom'
import { configure } from '@testing-library/react'
import { servidor } from '../src/mocks/node.js'

// Las esperas de findBy y waitFor llegan hasta 3 s (por defecto, 1 s). Las pruebas de páginas tardan 0,4 a 0,5 s y,
// con la CPU ocupada por varios procesos de Jest, dos fallaron una vez por llegar al segundo (ver README)
configure({ asyncUtilTimeout: 3000 })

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
