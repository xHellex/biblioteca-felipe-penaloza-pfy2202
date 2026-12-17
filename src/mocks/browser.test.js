import { setupWorker } from 'msw/browser'
import { worker } from './browser.js'
import { crearHandlers } from './handlers/index.js'

// El setupWorker real necesita un Service Worker (jsdom no lo tiene): se reemplaza por uno que devuelve lo que recibe
jest.mock('msw/browser', () => ({ setupWorker: jest.fn((...handlers) => ({ handlers })) }))
// Los handlers reales, espiados para ver con qué reloj se arman
jest.mock('./handlers/index.js', () => {
  const real = jest.requireActual('./handlers/index.js')
  return { crearHandlers: jest.fn(real.crearHandlers) }
})

const rutas = (handlers) => handlers.map((handler) => handler.info.header)

test('el worker del navegador se arma con los mismos handlers que usan las pruebas (REST y GraphQL)', () => {
  const compartidos = crearHandlers({ reloj: () => new Date() })

  expect(setupWorker).toHaveBeenCalledTimes(1)
  expect(rutas(worker.handlers)).toEqual(rutas(compartidos))
  expect(rutas(worker.handlers)).toEqual(expect.arrayContaining([expect.stringContaining('/api/libros'), expect.stringContaining('PrestamosDeUsuario')]))
})

test('el worker usa el reloj real, no el de las pruebas', () => {
  const { reloj } = crearHandlers.mock.calls[0][0]
  const antes = Date.now()

  expect(reloj()).toBeInstanceOf(Date)
  expect(reloj().getTime()).toBeGreaterThanOrEqual(antes)
  expect(reloj().getTime()).toBeLessThanOrEqual(Date.now())
})
