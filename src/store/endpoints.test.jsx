import process from 'node:process'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { Provider } from 'react-redux'
import { contarPeticiones } from '../../test/escuchas.js'
import { servidor } from '../mocks/node.js'
import * as registro from '../utils/registro.js'
import { api, LIMITE_LIBROS_POR_GENERO, SEGUNDOS_EN_CACHE, useLibrosDeGeneroQuery } from './api.js'
import { crearStore } from './index.js'

// Un store nuevo en cada prueba: la caché de una no responde en la siguiente
let store
beforeEach(() => {
  store = crearStore()
})
const envoltorio = ({ children }) => <Provider store={store}>{children}</Provider>
const pedir = (endpoint, arg) => store.dispatch(api.endpoints[endpoint].initiate(arg))

describe('los endpoints REST de la biblioteca', () => {
  test.each([
    ['generos', undefined, 'api/generos'],
    ['librosDeGenero', { generoId: 'poesia' }, 'api/libros?genero=poesia&limite=10'],
    ['libro', { id: 'tala' }, 'api/libros/tala'],
    ['usuarios', undefined, 'api/usuarios'],
    ['usuario', { id: 'u-12' }, 'api/usuarios/u-12'],
    ['resumen', undefined, 'api/resumen'],
  ])('%s pide %s y guarda la respuesta', async (endpoint, arg, ruta) => {
    const urls = []
    servidor.events.on('request:start', ({ request }) => urls.push(request.url))

    const { data, error } = await pedir(endpoint, arg)

    expect(error).toBeUndefined()
    expect(data).toEqual(await (await fetch(`http://localhost/${ruta}`)).json())
    expect(urls[0]).toBe(`http://localhost/${ruta}`)
  })

  test('pide a lo más 10 libros por género', () => {
    expect(LIMITE_LIBROS_POR_GENERO).toBe(10)
  })

  test('el modo demostración pasa ?simular= a la API', async () => {
    const { error } = await pedir('librosDeGenero', { generoId: 'poesia', simular: 'servidor' })

    expect(error).toEqual({ tipo: 'servidor', status: 500, mensaje: expect.any(String) })
  })

  test.each([
    ['red', { tipo: 'red' }],
    ['servidor', { tipo: 'servidor', status: 500 }],
  ])('una falla de %s llega con su tipo', async (simular, esperado) => {
    expect((await pedir('generos', { simular })).error).toMatchObject(esperado)
  })

  test('un libro que no existe llega como no-encontrado', async () => {
    expect((await pedir('libro', { id: 'no-existe' })).error).toMatchObject({ tipo: 'no-encontrado', status: 404 })
  })
})

describe('la validación de la forma (responseSchema con catchSchemaFailure)', () => {
  const ENDPOINTS = [['generos', undefined], ['librosDeGenero', { generoId: 'poesia' }], ['libro', { id: 'tala' }], ['usuarios', undefined], ['usuario', { id: 'u-01' }], ['resumen', undefined]]

  test.each(ENDPOINTS)('%s: una respuesta con otra forma llega como error de tipo respuesta, serializable', async (endpoint, arg) => {
    const { data, error } = await pedir(endpoint, { ...arg, simular: 'forma' })

    expect(data).toBeUndefined()
    expect(error).toEqual({ tipo: 'respuesta', mensaje: expect.any(String) })
    expect(JSON.parse(JSON.stringify(error))).toEqual(error)
  })

  test('onSchemaFailure la registra una sola vez y RTK Query no escribe en console.error', async () => {
    const registrar = jest.spyOn(registro, 'registrarFallo')
    const consola = jest.spyOn(console, 'error')

    await pedir('librosDeGenero', { generoId: 'poesia', simular: 'forma' })

    expect(registrar).toHaveBeenCalledTimes(1)
    expect(registrar).toHaveBeenCalledWith(expect.stringContaining('validar librosDeGenero'), expect.objectContaining({ tipo: 'respuesta' }))
    expect(consola).not.toHaveBeenCalled()
  })

  test('un 200 con JSON pero un campo inválido (un ISBN mal escrito) también se rechaza', async () => {
    servidor.use(http.get('*/api/libros/:id', () => HttpResponse.json({ id: 'x', titulo: 'X', autor: 'Y', isbn: '123', anio: 2000, copiasTotales: 1, copiasPrestadas: 0, copiasDisponibles: 1 })))

    expect((await pedir('libro', { id: 'x' })).error).toMatchObject({ tipo: 'respuesta' })
  })

  test('en producción la validación no se salta (skipSchemaValidation)', async () => {
    const modoAnterior = process.env.NODE_ENV
    process.env.NODE_ENV = 'production'
    try {
      await jest.isolateModulesAsync(async () => {
        // Módulos nuevos: RTK carga su build de producción (lo elige según NODE_ENV al importarse)
        const enProduccion = await import('./index.js')
        const { api: apiProduccion } = await import('./api.js')
        const tienda = enProduccion.crearStore()

        const { error } = await tienda.dispatch(apiProduccion.endpoints.generos.initiate({ simular: 'forma' }))

        expect(error).toMatchObject({ tipo: 'respuesta' })
      })
    } finally {
      process.env.NODE_ENV = modoAnterior
    }
  })
})

describe('la caché de RTK Query', () => {
  test('dos componentes que piden el mismo género hacen una sola petición', async () => {
    const peticiones = contarPeticiones()
    const { result: uno } = renderHook(() => useLibrosDeGeneroQuery({ generoId: 'fantasia' }), { wrapper: envoltorio })
    const { result: otro } = renderHook(() => useLibrosDeGeneroQuery({ generoId: 'fantasia' }), { wrapper: envoltorio })

    await waitFor(() => expect(otro.current.isSuccess).toBe(true))

    expect(uno.current.data).toBe(otro.current.data)
    expect(peticiones.rest).toBe(1)
  })

  test('volver a un género ya visto responde desde la caché, sin pedirlo de nuevo', async () => {
    const peticiones = contarPeticiones()
    const { result, rerender } = renderHook(({ generoId }) => useLibrosDeGeneroQuery({ generoId }), { wrapper: envoltorio, initialProps: { generoId: 'fantasia' } })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    rerender({ generoId: 'poesia' })
    await waitFor(() => expect(result.current.data.total).toBe(6))

    rerender({ generoId: 'fantasia' })

    expect(result.current.data.total).toBe(13)
    expect(result.current.isFetching).toBe(false)
    expect(peticiones.rest).toBe(2)
  })

  test('isLoading solo en la primera carga; al cambiar de género, isFetching con los datos anteriores a la vista', async () => {
    const { result, rerender } = renderHook(({ generoId }) => useLibrosDeGeneroQuery({ generoId }), { wrapper: envoltorio, initialProps: { generoId: 'fantasia' } })
    expect(result.current).toMatchObject({ isLoading: true, isFetching: true, data: undefined })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current).toMatchObject({ isLoading: false, isFetching: false })
    const fantasia = result.current.data

    rerender({ generoId: 'poesia' })

    // "Actualizando…": no vuelve el esqueleto de carga; currentData distingue los datos del género pedido
    expect(result.current).toMatchObject({ isLoading: false, isFetching: true, data: fantasia, currentData: undefined })
    await waitFor(() => expect(result.current.isFetching).toBe(false))
    expect(result.current.data.total).toBe(6)
    expect(result.current.currentData).toBe(result.current.data)
  })

  test('desmontar a mitad de la petición no la aborta: la respuesta queda en la caché y volver no pide de nuevo (feedback S4, punto 8)', async () => {
    const peticiones = contarPeticiones()
    let liberar
    const enEspera = new Promise((resolver) => {
      liberar = resolver
    })
    let senal
    // Retiene la petición y después deja que responda el handler normal
    servidor.use(http.get('*/api/libros', async ({ request }) => {
      senal = request.signal
      await enEspera
    }, { once: true }))
    const { unmount } = renderHook(() => useLibrosDeGeneroQuery({ generoId: 'historia' }), { wrapper: envoltorio })
    await waitFor(() => expect(senal).toBeDefined())

    unmount()
    liberar()

    await waitFor(() => expect(api.endpoints.librosDeGenero.select({ generoId: 'historia' })(store.getState()).data?.total).toBe(6))
    expect(senal.aborted).toBe(false)
    const { result } = renderHook(() => useLibrosDeGeneroQuery({ generoId: 'historia' }), { wrapper: envoltorio })
    expect(result.current).toMatchObject({ isLoading: false, isFetching: false })
    expect(result.current.data.total).toBe(6)
    expect(peticiones.rest).toBe(1)
  })

  test(`keepUnusedDataFor: sin nadie que los use, los datos quedan ${300} segundos y después se borran`, async () => {
    expect(SEGUNDOS_EN_CACHE).toBe(300)
    const suscripcion = pedir('librosDeGenero', { generoId: 'teatro' })
    await suscripcion
    const enCache = () => api.endpoints.librosDeGenero.select({ generoId: 'teatro' })(store.getState()).data
    jest.useFakeTimers()
    try {
      suscripcion.unsubscribe()

      act(() => jest.advanceTimersByTime(299_000))
      expect(enCache()).toEqual({ total: 0, libros: [] })

      act(() => jest.advanceTimersByTime(1_000))
      expect(enCache()).toBeUndefined()
    } finally {
      jest.useRealTimers()
    }
  })
})
