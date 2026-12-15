import { http, HttpResponse } from 'msw'
import { servidor } from '../mocks/node.js'
import { api } from './api.js'
import { crearStore } from './index.js'

// Un endpoint solo para estas pruebas: los de la biblioteca se agregan en B5
const apiDePrueba = api.injectEndpoints({
  endpoints: (build) => ({ prueba: build.query({ query: () => 'api/prueba' }) }),
  overrideExisting: true,
})

describe('crearStore', () => {
  test('crea un store nuevo cada vez, con la caché de RTK Query en state.api', () => {
    const uno = crearStore()
    const otro = crearStore()

    expect(uno).not.toBe(otro)
    expect(uno.getState()).toHaveProperty('api')
  })

  test('RTK Query pide a la API a través del store y guarda la respuesta en su caché', async () => {
    servidor.use(http.get('*/api/prueba', () => HttpResponse.json({ ok: true })))
    const store = crearStore()

    const resultado = await store.dispatch(apiDePrueba.endpoints.prueba.initiate())

    expect(resultado.data).toEqual({ ok: true })
    expect(apiDePrueba.endpoints.prueba.select()(store.getState()).data).toEqual({ ok: true })
  })

  test('un error de la API queda en el store con su tipo, sin avisos de RTK en la consola', async () => {
    const consola = jest.spyOn(console, 'error')
    servidor.use(http.get('*/api/prueba', () => HttpResponse.json({ mensaje: 'Caído' }, { status: 500 })))
    const store = crearStore()

    const resultado = await store.dispatch(apiDePrueba.endpoints.prueba.initiate())

    expect(resultado.error).toMatchObject({ tipo: 'servidor', status: 500 })
    expect(consola).not.toHaveBeenCalled()
  })

  test('acepta un estado inicial: un store nuevo con la caché de otro responde sin pedir nada', async () => {
    servidor.use(http.get('*/api/prueba', () => HttpResponse.json({ ok: true })))
    const anterior = crearStore()
    await anterior.dispatch(apiDePrueba.endpoints.prueba.initiate())

    const store = crearStore(anterior.getState())

    expect(apiDePrueba.endpoints.prueba.select()(store.getState()).data).toEqual({ ok: true })
  })
})
