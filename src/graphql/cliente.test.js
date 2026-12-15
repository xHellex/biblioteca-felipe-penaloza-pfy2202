import { gql } from '@apollo/client'
import { graphql, http, HttpResponse } from 'msw'
import { servidor } from '../mocks/node.js'
import { crearClienteApollo } from './cliente.js'

// Una consulta solo para estas pruebas: las de la biblioteca se agregan en B6
const CONSULTA = gql`query Prueba { saludo }`
const responde = () => servidor.use(graphql.query('Prueba', () => HttpResponse.json({ data: { saludo: 'hola' } })))

describe('crearClienteApollo', () => {
  test('crea un cliente nuevo con su propia caché cada vez que se llama', () => {
    const uno = crearClienteApollo()
    const otro = crearClienteApollo()

    expect(uno).not.toBe(otro)
    expect(uno.cache).not.toBe(otro.cache)
  })

  test('consulta en la URL de la API, que responde MSW', async () => {
    responde()

    const { data } = await crearClienteApollo().query({ query: CONSULTA })

    expect(data.saludo).toBe('hola')
  })

  test('por qué un cliente nuevo por prueba: un cliente usado responde desde su caché, sin pedir nada', async () => {
    responde()
    const usado = crearClienteApollo()
    await usado.query({ query: CONSULTA })

    // Desde aquí el servicio falla y se cuentan las peticiones
    let peticiones = 0
    servidor.use(http.post('*/graphql', () => {
      peticiones += 1
      return HttpResponse.error()
    }))

    expect((await usado.query({ query: CONSULTA })).data.saludo).toBe('hola')
    expect(peticiones).toBe(0)

    await expect(crearClienteApollo().query({ query: CONSULTA })).rejects.toThrow()
    expect(peticiones).toBe(1)
  })
})
