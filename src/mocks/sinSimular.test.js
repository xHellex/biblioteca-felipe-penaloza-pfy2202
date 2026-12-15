import { manejarSinSimular } from './sinSimular.js'

/** Simula lo que MSW le pasa a onUnhandledRequest: la petición y el objeto print. */
function avisa(manejador, url) {
  const print = { warning: jest.fn(), error: jest.fn() }
  manejador(new Request(url), print)
  return print.warning.mock.calls.length > 0
}

describe('manejarSinSimular', () => {
  const enDesarrollo = manejarSinSimular('development')

  test('en desarrollo avisa por una petición a la API REST que no está simulada', () => {
    expect(avisa(enDesarrollo, 'http://localhost:5173/api/no-simulada')).toBe(true)
  })

  test('en desarrollo avisa por una consulta GraphQL que no está simulada', () => {
    expect(avisa(enDesarrollo, 'http://localhost:5173/graphql')).toBe(true)
  })

  test('también reconoce la API bajo una ruta base (por ejemplo, en GitHub Pages)', () => {
    expect(avisa(enDesarrollo, 'https://usuario.github.io/biblioteca/api/libros')).toBe(true)
  })

  test('no avisa por los archivos que sirve Vite (módulos, dependencias, estilos)', () => {
    expect(avisa(enDesarrollo, 'http://localhost:5173/src/main.jsx')).toBe(false)
    expect(avisa(enDesarrollo, 'http://localhost:5173/node_modules/.vite/deps/react.js?v=1')).toBe(false)
    expect(avisa(enDesarrollo, 'http://localhost:5173/src/index.css')).toBe(false)
  })

  test('en producción deja pasar todo sin avisar', () => {
    expect(manejarSinSimular('production')).toBe('bypass')
  })
})
