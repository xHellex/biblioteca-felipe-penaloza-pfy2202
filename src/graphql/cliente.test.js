import { http, HttpResponse } from 'msw'
import { servidor } from '../mocks/node.js'
import { crearClienteApollo } from './cliente.js'
import { PRESTATARIOS_DE_LIBRO } from './operaciones.js'

const consulta = { query: PRESTATARIOS_DE_LIBRO, variables: { id: 'tala' } }

describe('crearClienteApollo', () => {
  test('crea un cliente nuevo con su propia caché cada vez que se llama', () => {
    const uno = crearClienteApollo()
    const otro = crearClienteApollo()

    expect(uno).not.toBe(otro)
    expect(uno.cache).not.toBe(otro.cache)
  })

  test('consulta en la URL de la API, que responde MSW', async () => {
    const { data } = await crearClienteApollo().query(consulta)

    expect(data.libro).toMatchObject({ __typename: 'Libro', id: 'tala', titulo: 'Tala' })
  })

  test('por qué un cliente nuevo por prueba: un cliente usado responde desde su caché, sin pedir nada', async () => {
    const usado = crearClienteApollo()
    await usado.query(consulta)

    // Desde aquí el servicio falla y se cuentan las peticiones
    let peticiones = 0
    servidor.use(http.post('*/graphql', () => {
      peticiones += 1
      return HttpResponse.error()
    }))

    expect((await usado.query(consulta)).data.libro.id).toBe('tala')
    expect(peticiones).toBe(0)

    await expect(crearClienteApollo().query(consulta)).rejects.toThrow()
    expect(peticiones).toBe(1)
  })
})
