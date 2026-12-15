import { ApolloProvider } from '@apollo/client/react'
import { crearClienteApollo } from '../src/graphql/cliente.js'

/**
 * Envoltorio para renderHook o render con un cliente Apollo NUEVO en cada llamada (una por prueba):
 * la caché de una prueba no responde en la siguiente. Se puede pasar un cliente para compartirlo
 * entre dos montajes de la misma prueba.
 */
export const envoltorioApollo = (cliente = crearClienteApollo()) => function Envoltorio({ children }) {
  return <ApolloProvider client={cliente}>{children}</ApolloProvider>
}
