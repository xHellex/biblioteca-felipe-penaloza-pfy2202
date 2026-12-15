import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { urlApi } from '../services/rest/urlApi.js'

/**
 * Cliente Apollo con su propia caché. La app crea uno al arrancar; las pruebas crean uno nuevo
 * por prueba, para que la caché de una no responda en la siguiente.
 */
export function crearClienteApollo() {
  return new ApolloClient({
    link: new HttpLink({ uri: urlApi('graphql') }),
    cache: new InMemoryCache(),
  })
}
