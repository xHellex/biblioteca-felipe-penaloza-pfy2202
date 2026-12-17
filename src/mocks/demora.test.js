import { DEMORA } from './demora.js'

test('la demora de la API simulada es 0 en las pruebas y visible en el navegador', async () => {
  expect(DEMORA).toBe(0)

  await jest.isolateModulesAsync(async () => {
    jest.doMock('../config/entorno.js', () => ({ MODO: 'development' }))
    const enNavegador = await import('./demora.js')
    expect(enNavegador.DEMORA).toBeGreaterThan(0)
  })
})
