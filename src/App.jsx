import { ApolloProvider } from '@apollo/client/react'
import { useState } from 'react'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router'
import { BASE_URL } from './config/entorno.js'
import { crearClienteApollo } from './graphql/cliente.js'
import { rutaBaseRouter } from './services/rest/urlApi.js'
import { crearStore } from './store/index.js'

/**
 * Los proveedores de la app en el navegador: un store de Redux (con RTK Query para REST) y un cliente
 * Apollo (GraphQL) para toda la sesión, y el router en la ruta base del sitio.
 * Las pruebas montan las rutas con sus propios proveedores (un store y un cliente nuevos por prueba).
 */
export function Proveedores({ children }) {
  const [store] = useState(crearStore)
  const [cliente] = useState(crearClienteApollo)

  return (
    <Provider store={store}>
      <ApolloProvider client={cliente}>
        <BrowserRouter basename={rutaBaseRouter(BASE_URL)}>{children}</BrowserRouter>
      </ApolloProvider>
    </Provider>
  )
}

/** La portada. Las rutas de la biblioteca se agregan en el paso B8. */
export function Portada() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold text-biblio-900">Lecturas para Todos</h1>
      <p className="mt-2 text-slate-700">Préstamos y disponibilidad de los libros de la biblioteca.</p>
    </main>
  )
}

/** La aplicación de la biblioteca. */
export default function App() {
  return (
    <Proveedores>
      <Portada />
    </Proveedores>
  )
}
