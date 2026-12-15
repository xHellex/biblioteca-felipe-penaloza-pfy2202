import { CombinedGraphQLErrors, ServerError, ServerParseError } from '@apollo/client/errors'
import { http, HttpResponse } from 'msw'
import { servidor } from '../mocks/node.js'
import { MENSAJES, permiteReintento } from '../services/mensajes.js'
import { crearClienteApollo } from './cliente.js'
import { traducirErrorGraphql } from './errores.js'
import { PRESTATARIOS_DE_LIBRO } from './operaciones.js'

const respuesta = (status) => new Response('', { status })

describe('traducirErrorGraphql (errores armados a mano)', () => {
  test('un error GraphQL del servidor → servidor, con el mensaje recibido', () => {
    const error = new CombinedGraphQLErrors({ errors: [{ message: 'El servicio no responde.' }] })
    expect(traducirErrorGraphql(error)).toMatchObject({ name: 'ErrorApi', tipo: 'servidor', message: 'El servicio no responde.' })
  })

  test('un status 5xx → servidor; 404 o 405 → sin-servicio; otro 4xx → respuesta', () => {
    expect(traducirErrorGraphql(new ServerError('x', { response: respuesta(503), bodyText: '' })).tipo).toBe('servidor')
    expect(traducirErrorGraphql(new ServerError('x', { response: respuesta(404), bodyText: '' })).tipo).toBe('sin-servicio')
    expect(traducirErrorGraphql(new ServerError('x', { response: respuesta(405), bodyText: '' })).tipo).toBe('sin-servicio')
    expect(traducirErrorGraphql(new ServerError('x', { response: respuesta(400), bodyText: '' })).tipo).toBe('respuesta')
  })

  test('un cuerpo que no es JSON → respuesta', () => {
    const error = new ServerParseError(new SyntaxError('Unexpected token <'), { response: respuesta(200), bodyText: '<html>' })
    expect(traducirErrorGraphql(error).tipo).toBe('respuesta')
  })

  test('cualquier otra falla (fetch rechazado) → red', () => {
    expect(traducirErrorGraphql(new TypeError('Failed to fetch')).tipo).toBe('red')
  })
})

/** Hace la consulta real con Apollo y MSW, y devuelve el error traducido. Falla si la consulta no falla. */
function errorDeConsulta(context) {
  return crearClienteApollo()
    .query({ query: PRESTATARIOS_DE_LIBRO, variables: { id: 'tala' }, context })
    .then(
      () => { throw new Error('La consulta debía fallar') },
      traducirErrorGraphql,
    )
}

const respondeGraphql = (resolver) => servidor.use(http.post('*/graphql', resolver))

describe('traducirErrorGraphql con los errores reales de Apollo, a la tabla de mensajes', () => {
  test.each([
    ['un error GraphQL (modo demostración)', null, 'servidor', true],
    ['un 500', () => new HttpResponse('', { status: 500 }), 'servidor', true],
    ['la red caída', () => HttpResponse.error(), 'red', true],
    ['un 404 en HTML del hosting', () => new HttpResponse('<html></html>', { status: 404, headers: { 'content-type': 'text/html' } }), 'sin-servicio', false],
    ['un 405 (Pages no acepta POST)', () => new HttpResponse('', { status: 405 }), 'sin-servicio', false],
    ['un 200 en HTML (el index.html, sin la API simulada)', () => new HttpResponse('<html></html>', { headers: { 'content-type': 'text/html; charset=utf-8' } }), 'sin-servicio', false],
    ['un 200 que no es JSON ni HTML', () => new HttpResponse('ok', { headers: { 'content-type': 'text/plain' } }), 'respuesta', false],
  ])('%s → %s, con su mensaje de la tabla (Reintentar: %s)', async (_caso, resolver, tipo, reintento) => {
    if (resolver) respondeGraphql(resolver)
    const context = resolver ? undefined : { headers: { 'x-simular': 'graphql' } }

    const error = await errorDeConsulta(context)

    expect(error).toMatchObject({ name: 'ErrorApi', tipo })
    expect(MENSAJES[error.tipo]).toEqual(expect.objectContaining({ titulo: expect.any(String), sugerencia: expect.any(String) }))
    expect(permiteReintento(error)).toBe(reintento)
  })

  test('el error GraphQL conserva el mensaje del servicio', async () => {
    const error = await errorDeConsulta({ headers: { 'x-simular': 'graphql' } })
    expect(error.message).toMatch(/no está disponible/)
  })
})
