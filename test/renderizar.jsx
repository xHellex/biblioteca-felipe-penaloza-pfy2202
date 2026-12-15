import { ApolloProvider } from '@apollo/client/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, useLocation } from 'react-router'
import { Rutas } from '../src/App.jsx'
import { crearClienteApollo } from '../src/graphql/cliente.js'
import { crearStore } from '../src/store/index.js'

/** MemoryRouter no cambia window.location: este elemento oculto muestra la ruta actual. */
function Ubicacion() {
  const { pathname, search } = useLocation()
  return <div role="note" hidden>{pathname + search}</div>
}

/**
 * Monta las rutas reales de la app con un store de Redux y un cliente Apollo NUEVOS (la caché de
 * una prueba no responde en la siguiente) y MSW como servidor.
 * entrada: una ruta ('/libros') o { pathname, search, state }, por ejemplo para simular la recarga
 * de un detalle al que se llegó desde la lista (location.state sobrevive en history.state).
 */
export function renderizarApp(entrada = '/') {
  const store = crearStore()
  const cliente = crearClienteApollo()
  const utils = render(
    <Provider store={store}>
      <ApolloProvider client={cliente}>
        <MemoryRouter initialEntries={[entrada]}>
          <Rutas />
          <Ubicacion />
        </MemoryRouter>
      </ApolloProvider>
    </Provider>,
  )
  return { usuario: userEvent.setup(), store, cliente, ...utils }
}

/** La ruta actual con su query string, por ejemplo "/libros?genero=fantasia". */
export const ubicacionActual = () => screen.getByRole('note', { hidden: true }).textContent
