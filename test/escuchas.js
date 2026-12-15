import { servidor } from '../src/mocks/node.js'

/**
 * Cuenta las peticiones que recibe MSW, separadas en REST y GraphQL. El objeto devuelto se
 * actualiza solo. test/setup.js quita la escucha después de cada prueba.
 */
export function contarPeticiones() {
  const peticiones = { rest: 0, graphql: 0 }
  servidor.events.on('request:start', ({ request }) => {
    if (new URL(request.url).pathname.endsWith('/graphql')) peticiones.graphql += 1
    else peticiones.rest += 1
  })
  return peticiones
}
