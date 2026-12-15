import { ApolloProvider } from '@apollo/client/react'
import { lazy, useState } from 'react'
import { Provider } from 'react-redux'
import { BrowserRouter, Route, Routes } from 'react-router'
import PlantillaSitio from './components/templates/PlantillaSitio.jsx'
import { BASE_URL } from './config/entorno.js'
import { crearClienteApollo } from './graphql/cliente.js'
import { rutaBaseRouter } from './services/rest/urlApi.js'
import { crearStore } from './store/index.js'

// Cada página es un archivo aparte que se descarga al visitarla (el Suspense está en la plantilla)
const PaginaInicio = lazy(() => import('./pages/PaginaInicio.jsx'))
const PaginaCatalogo = lazy(() => import('./pages/PaginaCatalogo.jsx'))
const PaginaLibro = lazy(() => import('./pages/PaginaLibro.jsx'))
const PaginaUsuarios = lazy(() => import('./pages/PaginaUsuarios.jsx'))
const PaginaUsuario = lazy(() => import('./pages/PaginaUsuario.jsx'))
const PaginaNoEncontrada = lazy(() => import('./pages/PaginaNoEncontrada.jsx'))

/**
 * Los proveedores de la app en el navegador: un store de Redux (con RTK Query para REST) y un cliente
 * Apollo (GraphQL) para toda la sesión, y el router en la ruta base del sitio.
 * Las pruebas montan las rutas con sus propios proveedores (test/renderizar.jsx).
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

/** Las rutas de la biblioteca, anidadas en la plantilla. */
export function Rutas() {
  return (
    <Routes>
      <Route element={<PlantillaSitio />}>
        <Route index element={<PaginaInicio />} />
        <Route path="libros" element={<PaginaCatalogo />} />
        <Route path="libros/:id" element={<PaginaLibro />} />
        <Route path="usuarios" element={<PaginaUsuarios />} />
        <Route path="usuarios/:id" element={<PaginaUsuario />} />
        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
    </Routes>
  )
}

/** La aplicación de la biblioteca. */
export default function App() {
  return (
    <Proveedores>
      <Rutas />
    </Proveedores>
  )
}
