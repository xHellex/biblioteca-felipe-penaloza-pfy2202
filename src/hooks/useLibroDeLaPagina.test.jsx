import { renderHook, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { libro } from '../../test/datosComponentes.js'
import { servidor } from '../mocks/node.js'
import { crearStore } from '../store/index.js'
import { useLibroDeLaPagina } from './useLibroDeLaPagina.js'

/** Monta el hook en /libros/:id con un store nuevo (como al abrir o recargar la página) y el state dado. */
function renderizar(id, state, store = crearStore()) {
  const envoltorio = ({ children }) => (
    <Provider store={store}>
      <MemoryRouter initialEntries={[{ pathname: `/libros/${id}`, state }]}>{children}</MemoryRouter>
    </Provider>
  )
  return { store, ...renderHook(() => useLibroDeLaPagina(id), { wrapper: envoltorio }) }
}

/** Cuenta las peticiones REST al detalle de un libro (/api/libros/:id), no las de los géneros. */
function contarPeticionesDelLibro() {
  const peticiones = { libro: 0 }
  servidor.events.on('request:start', ({ request }) => {
    if (/\/api\/libros\/[^/?]+$/.test(new URL(request.url).pathname)) peticiones.libro += 1
  })
  return peticiones
}

describe('useLibroDeLaPagina: el libro de la página, su género y la ruta de vuelta (feedback de S8, punto 4)', () => {
  test('desde el catálogo: usa el libro del state al instante, sin pedirlo a REST', async () => {
    const peticiones = contarPeticionesDelLibro()
    const { result } = renderizar('el-hobbit', { libro })

    expect(result.current).toMatchObject({ libro, titulo: 'El hobbit', rutaCatalogo: '/libros?genero=fantasia', noExiste: false })
    expect(result.current.consulta.cargando).toBe(false)
    await waitFor(() => expect(result.current.genero?.nombre).toBe('Fantasía'))
    expect(peticiones.libro).toBe(0)
  })

  test('por enlace directo (sin state): "Cargando libro…" y después el libro desde REST, con una petición', async () => {
    const peticiones = contarPeticionesDelLibro()
    const { result } = renderizar('el-hobbit')

    expect(result.current).toMatchObject({ libro: undefined, titulo: 'Cargando libro…', rutaCatalogo: '/libros' })
    expect(result.current.consulta.cargando).toBe(true)
    await waitFor(() => expect(result.current.libro?.titulo).toBe('El hobbit'))
    expect(result.current.rutaCatalogo).toBe('/libros?genero=fantasia')
    await waitFor(() => expect(result.current.genero?.nombre).toBe('Fantasía'))
    expect(peticiones.libro).toBe(1)
  })

  test('un state de otro libro no se usa: el libro se pide a REST, con su propio género', async () => {
    const peticiones = contarPeticionesDelLibro()
    const { result } = renderizar('cien-anios-de-soledad', { libro })

    expect(result.current.libro).toBeUndefined()
    await waitFor(() => expect(result.current.libro?.titulo).toBe('Cien años de soledad'))
    expect(peticiones.libro).toBe(1)
    // Su propio género, no el primero de la lista
    await waitFor(() => expect(result.current.genero?.nombre).toBe('Novela'))
    expect(result.current.rutaCatalogo).toBe('/libros?genero=novela')
  })

  test('después de recargar (store nuevo, Redux vacío): el state sigue en el historial y la vuelta usa el género del libro', async () => {
    const { unmount } = renderizar('el-hobbit', { libro })
    unmount()
    const peticiones = contarPeticionesDelLibro()

    const { result, store } = renderizar('el-hobbit', { libro })

    expect(store.getState().filtros.generoId).toBeNull()
    expect(result.current).toMatchObject({ libro, titulo: 'El hobbit', rutaCatalogo: '/libros?genero=fantasia' })
    await waitFor(() => expect(result.current.genero?.nombre).toBe('Fantasía'))
    expect(peticiones.libro).toBe(0)
  })

  test('un libro inexistente: noExiste, título "Libro" y la vuelta al catálogo sin género', async () => {
    const { result } = renderizar('no-existe')

    await waitFor(() => expect(result.current.noExiste).toBe(true))
    expect(result.current).toMatchObject({ libro: undefined, titulo: 'Libro', rutaCatalogo: '/libros' })
    expect(result.current.consulta.error).toMatchObject({ tipo: 'no-encontrado' })
  })
})
