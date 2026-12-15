import { http, HttpResponse } from 'msw'
import { servidor } from '../mocks/node.js'
import * as registro from '../utils/registro.js'
import { baseQueryRest } from './api.js'

const responde = (respuesta) => servidor.use(http.get('*/api/prueba', () => respuesta))
const pedir = (args, signal = new AbortController().signal) => baseQueryRest(args, { signal })

/** RTK Query guarda los errores en el store: tienen que ser objetos simples, que sobrevivan a JSON. */
const esSerializable = (valor) => expect(JSON.parse(JSON.stringify(valor))).toEqual(valor)

describe('baseQueryRest: el cliente REST heredado, adaptado a RTK Query', () => {
  test('una respuesta 200 con JSON llega como data', async () => {
    responde(HttpResponse.json([{ id: 'fantasia' }]))

    expect(await pedir('api/prueba')).toEqual({ data: [{ id: 'fantasia' }] })
  })

  test('envía los parámetros en la URL y omite los vacíos', async () => {
    let url
    servidor.use(http.get('*/api/prueba', ({ request }) => {
      url = new URL(request.url)
      return HttpResponse.json([])
    }))

    await pedir({ ruta: 'api/prueba', params: { genero: 'fantasia', limite: 10, simular: undefined } })

    expect(Object.fromEntries(url.searchParams)).toEqual({ genero: 'fantasia', limite: '10' })
  })

  test.each([
    ['un 500 con mensaje', HttpResponse.json({ mensaje: 'El servicio no está disponible.' }, { status: 500 }), { tipo: 'servidor', status: 500, mensaje: 'El servicio no está disponible.' }],
    ['un 404 con el mensaje de la API', HttpResponse.json({ mensaje: 'Ese libro no existe.' }, { status: 404 }), { tipo: 'no-encontrado', status: 404, mensaje: 'Ese libro no existe.' }],
    ['un 404 en HTML del hosting', HttpResponse.html('<p>404</p>', { status: 404 }), { tipo: 'sin-servicio', status: 404 }],
    ['un 200 en HTML (el index.html, sin la API simulada)', HttpResponse.html('<!doctype html>'), { tipo: 'sin-servicio', status: 200 }],
    ['un 200 que no es JSON ni HTML', HttpResponse.text('ok'), { tipo: 'respuesta', status: 200 }],
  ])('%s → un error serializable del tipo de la tabla de mensajes', async (_caso, respuesta, esperado) => {
    responde(respuesta)

    const { error } = await pedir('api/prueba')

    expect(error).toMatchObject(esperado)
    expect(error.mensaje).toEqual(expect.any(String))
    esSerializable(error)
  })

  test('la red caída → error del tipo red', async () => {
    responde(HttpResponse.error())

    const { error } = await pedir('api/prueba')

    expect(error).toMatchObject({ tipo: 'red' })
    esSerializable(error)
  })

  test('cada falla queda registrada una vez, con su ayuda técnica (solo en la consola de desarrollo)', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    responde(HttpResponse.json({ mensaje: 'Caído' }, { status: 500 }))

    await pedir('api/prueba')

    expect(espia).toHaveBeenCalledTimes(1)
    expect(espia).toHaveBeenCalledWith(expect.stringMatching(/^pedir api\/prueba: La API respondió 5xx/), expect.objectContaining({ tipo: 'servidor' }))
  })

  test('una petición cancelada no es una falla: devuelve el tipo cancelada y no se registra', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    responde(HttpResponse.json([]))
    const control = new AbortController()
    control.abort()

    const { error } = await pedir('api/prueba', control.signal)

    expect(error).toEqual({ tipo: 'cancelada' })
    expect(espia).not.toHaveBeenCalled()
  })
})
