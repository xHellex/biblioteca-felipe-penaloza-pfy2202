import { http, HttpResponse } from 'msw'
import { servidor } from '../../mocks/node.js'
import { MENSAJES, permiteReintento } from '../mensajes.js'
import { obtenerJSON } from './clienteRest.js'

const conRespuesta = (respuesta) => servidor.use(http.get('*/api/prueba', () => respuesta))

describe('obtenerJSON', () => {
  test('devuelve el JSON de una respuesta 2xx', async () => {
    conRespuesta(HttpResponse.json({ ok: true }))

    expect(await obtenerJSON('api/prueba')).toEqual({ ok: true })
  })

  test('500 con mensaje del servidor → servidor, con ese mensaje y Reintentar', async () => {
    conRespuesta(HttpResponse.json({ mensaje: 'El servicio de la biblioteca no está disponible.' }, { status: 500 }))

    const error = await obtenerJSON('api/prueba').catch((e) => e)

    expect(error).toMatchObject({ tipo: 'servidor', status: 500, message: 'El servicio de la biblioteca no está disponible.' })
    expect(permiteReintento(error)).toBe(true)
  })

  test('500 sin cuerpo JSON → servidor, con el detalle de la tabla', async () => {
    conRespuesta(new HttpResponse('Internal Server Error', { status: 500, headers: { 'Content-Type': 'text/plain' } }))

    await expect(obtenerJSON('api/prueba')).rejects.toMatchObject({ tipo: 'servidor', status: 500, message: MENSAJES.servidor.detalle })
  })

  test('falla de red → red, con Reintentar', async () => {
    conRespuesta(HttpResponse.error())

    const error = await obtenerJSON('api/prueba').catch((e) => e)

    expect(error).toMatchObject({ tipo: 'red' })
    expect(permiteReintento(error)).toBe(true)
  })

  test('404 con mensaje JSON de la API → no-encontrado, sin Reintentar', async () => {
    conRespuesta(HttpResponse.json({ mensaje: 'Ese libro no existe.' }, { status: 404 }))

    const error = await obtenerJSON('api/prueba').catch((e) => e)

    expect(error).toMatchObject({ tipo: 'no-encontrado', status: 404, message: 'Ese libro no existe.' })
    expect(permiteReintento(error)).toBe(false)
  })

  test('404 sin JSON (lo responde el hosting, no la API) → sin-servicio', async () => {
    conRespuesta(HttpResponse.html('<!doctype html><p>404</p>', { status: 404 }))

    await expect(obtenerJSON('api/prueba')).rejects.toMatchObject({ tipo: 'sin-servicio', status: 404 })
  })

  test('otro 4xx → respuesta, sin Reintentar', async () => {
    conRespuesta(HttpResponse.json({ mensaje: 'Categoría inválida.' }, { status: 400 }))

    await expect(obtenerJSON('api/prueba')).rejects.toMatchObject({ tipo: 'respuesta', status: 400 })
  })

  test('un 200 en HTML (el index.html, porque la API simulada no respondió) → sin-servicio, sin Reintentar', async () => {
    conRespuesta(HttpResponse.html('<!doctype html><p>index</p>'))

    const error = await obtenerJSON('api/prueba').catch((e) => e)

    expect(error).toMatchObject({ tipo: 'sin-servicio', status: 200 })
    expect(permiteReintento(error)).toBe(false)
  })

  test('un 200 cuyo cuerpo no es JSON ni HTML → respuesta', async () => {
    conRespuesta(HttpResponse.text('ok'))

    await expect(obtenerJSON('api/prueba')).rejects.toMatchObject({ tipo: 'respuesta', status: 200 })
  })

  test('un 200 con JSON de forma inesperada se entrega igual: lo valida el servicio', async () => {
    conRespuesta(HttpResponse.json({ datos: 'inesperado' }))

    expect(await obtenerJSON('api/prueba')).toEqual({ datos: 'inesperado' })
  })

  test('cancelar antes de que llegue la respuesta se propaga como AbortError, no como error para la persona', async () => {
    conRespuesta(HttpResponse.json([]))
    const control = new AbortController()
    const promesa = obtenerJSON('api/prueba', { signal: control.signal })
    control.abort()

    await expect(promesa).rejects.toMatchObject({ name: 'AbortError' })
  })

  test('cancelar mientras se lee el cuerpo también se propaga como AbortError', async () => {
    conRespuesta(HttpResponse.json([]))
    jest.spyOn(Response.prototype, 'json').mockRejectedValueOnce(new DOMException('Cancelada', 'AbortError'))

    await expect(obtenerJSON('api/prueba')).rejects.toMatchObject({ name: 'AbortError' })
  })
})
