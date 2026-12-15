import { act, screen, waitFor, within } from '@testing-library/react'
import { graphql, http, HttpResponse } from 'msw'
import { contarPeticiones } from '../../test/escuchas.js'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'
import { biblioteca } from '../mocks/datos/biblioteca.js'
import { AHORA_PRUEBAS, servidor } from '../mocks/node.js'
import { generoElegido } from '../store/filtrosSlice.js'

/*
 * Tabla de escenarios de carga (README, feedback de S4): una prueba por fila. Cada una comprueba lo
 * que ve la persona, los datos que se conservan y cuántas peticiones REST y GraphQL se hacen.
 */

const datos = biblioteca(AHORA_PRUEBAS)
const tarjetas = () => screen.queryAllByTestId('tarjeta-libro')
const prestatarios = () => screen.getByRole('region', { name: 'Quién tiene el libro' })
const encabezado = () => screen.getByRole('region', { name: 'Datos del libro' })

/** La siguiente respuesta espera hasta que la prueba la libere; al liberarla, la atiende el handler normal. */
function retener(handler) {
  let liberar
  const enEspera = new Promise((resolver) => {
    liberar = resolver
  })
  servidor.use(handler(() => enEspera))
  return () => liberar(undefined)
}
const retenerSiguientesLibros = () => retener((resolver) => http.get('*/api/libros', resolver, { once: true }))
const retenerSiguientesPrestatarios = () => retener((resolver) => graphql.query('PrestatariosDeLibro', resolver, { once: true }))

describe('escenarios de carga', () => {
  test('primera carga de un género: "Cargando libros…" y el esqueleto, después 10 tarjetas (2 REST: géneros y libros)', async () => {
    const peticiones = contarPeticiones()
    const liberar = retenerSiguientesLibros()
    renderizarApp('/libros?genero=fantasia')

    expect(await screen.findByText('Cargando libros…')).toHaveRole('status')
    expect(tarjetas()).toHaveLength(0)

    liberar()
    await waitFor(() => expect(tarjetas()).toHaveLength(10))
    expect(peticiones).toEqual({ rest: 2, graphql: 0 })
  })

  test('cambiar de género con libros a la vista: las tarjetas anteriores con "Actualizando…" visible (1 REST más)', async () => {
    const { usuario } = renderizarApp('/libros?genero=fantasia')
    await waitFor(() => expect(tarjetas()).toHaveLength(10))
    const peticiones = contarPeticiones()

    const liberar = retenerSiguientesLibros()
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Género' }), 'poesia')
    expect(await screen.findByText('Actualizando…')).toBeVisible()
    expect(tarjetas()).toHaveLength(10)

    liberar()
    await waitFor(() => expect(tarjetas()).toHaveLength(6))
    expect(screen.queryByText('Actualizando…')).not.toBeInTheDocument()
    expect(peticiones).toEqual({ rest: 1, graphql: 0 })
  })

  test('volver a un género ya visto: las tarjetas al instante, sin indicador (0 peticiones, caché de RTK Query)', async () => {
    const { usuario } = renderizarApp('/libros?genero=fantasia')
    await waitFor(() => expect(tarjetas()).toHaveLength(10))
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Género' }), 'poesia')
    await waitFor(() => expect(tarjetas()).toHaveLength(6))
    const peticiones = contarPeticiones()

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Género' }), 'fantasia')

    expect(tarjetas()).toHaveLength(10)
    expect(screen.queryByText('Actualizando…')).not.toBeInTheDocument()
    expect(peticiones).toEqual({ rest: 0, graphql: 0 })
  })

  test('abrir un libro desde el catálogo: el encabezado al instante y un esqueleto en los prestatarios (0 REST + 1 GraphQL)', async () => {
    const { usuario } = renderizarApp('/libros?genero=fantasia')
    await waitFor(() => expect(tarjetas()).toHaveLength(10))
    const peticiones = contarPeticiones()
    const liberar = retenerSiguientesPrestatarios()

    await usuario.click(screen.getByRole('link', { name: 'El hobbit' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'El hobbit' })).toBeInTheDocument()
    expect(encabezado()).toHaveTextContent('J. R. R. Tolkien')
    expect(within(prestatarios()).getByRole('status')).toHaveTextContent('Cargando préstamos…')

    liberar()
    expect(await within(prestatarios()).findAllByTestId('fila-prestatario')).toHaveLength(2)
    expect(peticiones).toEqual({ rest: 0, graphql: 1 })
  })

  test('recargar un libro al que se llegó desde el catálogo: location.state sigue ahí; el nombre del género se pide (1 REST + 1 GraphQL)', async () => {
    const peticiones = contarPeticiones()
    const hobbit = datos.libros.find((libro) => libro.id === 'el-hobbit')
    // Una recarga: la entrada del historial conserva su state; el store y Apollo empiezan vacíos
    renderizarApp({ pathname: '/libros/el-hobbit', state: { libro: hobbit } })

    expect(await screen.findByRole('heading', { level: 1, name: 'El hobbit' })).toBeInTheDocument()
    expect(await within(encabezado()).findByText('Fantasía')).toBeVisible()
    expect(await within(prestatarios()).findAllByTestId('fila-prestatario')).toHaveLength(2)
    expect(peticiones).toEqual({ rest: 1, graphql: 1 })
  })

  test('después de recargar, "Volver al catálogo" lleva al género del libro, sin depender de Redux', async () => {
    const hobbit = datos.libros.find((libro) => libro.id === 'el-hobbit')
    const { usuario, store } = renderizarApp({ pathname: '/libros/el-hobbit', state: { libro: hobbit } })
    await screen.findByRole('heading', { level: 1, name: 'El hobbit' })
    expect(store.getState().filtros.generoId).toBeNull()

    await usuario.click(screen.getByRole('link', { name: 'Volver al catálogo' }))
    await waitFor(() => expect(tarjetas()).toHaveLength(10))
    expect(ubicacionActual()).toBe('/libros?genero=fantasia')
    expect(screen.getByRole('combobox', { name: 'Género' })).toHaveValue('fantasia')
  })

  test('cada libro muestra su propio género: Cien años de soledad es de Novela', async () => {
    renderizarApp('/libros/cien-anios-de-soledad')

    expect(await within(encabezado()).findByText('Novela')).toBeVisible()
    expect(within(encabezado()).queryByText('Fantasía')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/libros?genero=novela')
  })

  test('"Volver al catálogo" usa el género del libro aunque Redux tenga otro; el menú sigue a Redux', async () => {
    const { store } = renderizarApp('/libros/el-hobbit')
    await screen.findByRole('heading', { level: 1, name: 'El hobbit' })

    act(() => store.dispatch(generoElegido('poesia')))
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/libros?genero=fantasia')
    expect(screen.getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/libros?genero=poesia')
  })

  test('un state de otro libro no se usa: el encabezado y los géneros se piden a la API (2 REST + 1 GraphQL)', async () => {
    const peticiones = contarPeticiones()
    const otro = datos.libros.find((libro) => libro.id === 'momo')
    renderizarApp({ pathname: '/libros/el-hobbit', state: { libro: otro } })

    expect(await screen.findByRole('heading', { level: 1, name: 'El hobbit' })).toBeInTheDocument()
    await within(prestatarios()).findAllByTestId('fila-prestatario')
    expect(await within(encabezado()).findByText('Fantasía')).toBeVisible()
    expect(peticiones).toEqual({ rest: 2, graphql: 1 })
  })

  test('un state de otra persona no se usa: el encabezado se pide a la API (1 REST + 1 GraphQL)', async () => {
    const peticiones = contarPeticiones()
    const otra = datos.usuarios.find((persona) => persona.id === 'u-01')
    renderizarApp({ pathname: '/usuarios/u-02', state: { usuario: otra } })

    const nombre = datos.usuarios.find((persona) => persona.id === 'u-02').nombre
    expect(await screen.findByRole('heading', { level: 1, name: nombre })).toBeInTheDocument()
    await screen.findAllByTestId('fila-prestamo')
    expect(peticiones).toEqual({ rest: 1, graphql: 1 })
  })

  test('abrir un libro por enlace directo: "Cargando libro…" y las dos partes cargan por separado (2 REST, el libro y los géneros, + 1 GraphQL)', async () => {
    const peticiones = contarPeticiones()
    renderizarApp('/libros/el-hobbit')

    expect(await screen.findByRole('heading', { level: 1, name: 'Cargando libro…' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'El hobbit' })).toBeInTheDocument()
    expect(await within(prestatarios()).findAllByTestId('fila-prestatario')).toHaveLength(2)
    expect(await within(encabezado()).findByText('Fantasía')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/libros?genero=fantasia')
    expect(peticiones).toEqual({ rest: 2, graphql: 1 })
  })

  test('volver a un libro ya visitado: todo al instante, sin indicador (0 peticiones, caché de Apollo)', async () => {
    const { usuario } = renderizarApp('/libros?genero=fantasia')
    await usuario.click(await screen.findByRole('link', { name: 'El hobbit' }))
    await within(prestatarios()).findAllByTestId('fila-prestatario')
    await usuario.click(screen.getByRole('link', { name: 'Volver al catálogo' }))
    await waitFor(() => expect(tarjetas()).toHaveLength(10))

    const peticiones = contarPeticiones()
    await usuario.click(screen.getByRole('link', { name: 'El hobbit' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'El hobbit' })).toBeInTheDocument()
    expect(within(prestatarios()).getAllByTestId('fila-prestatario')).toHaveLength(2)
    expect(within(prestatarios()).queryByRole('status')).not.toBeInTheDocument()
    expect(peticiones).toEqual({ rest: 0, graphql: 0 })
  })

  test('la lista de personas: "Cargando personas…" y después las 12 filas (1 REST)', async () => {
    const peticiones = contarPeticiones()
    renderizarApp('/usuarios')

    expect(await screen.findByText('Cargando personas…')).toHaveRole('status')
    expect(await screen.findAllByTestId('fila-usuario')).toHaveLength(12)
    expect(peticiones).toEqual({ rest: 1, graphql: 0 })
  })

  test('una ruta que no existe no pide nada (0 peticiones)', async () => {
    const peticiones = contarPeticiones()
    renderizarApp('/una-ruta-que-no-existe')

    expect(await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument()
    expect(peticiones).toEqual({ rest: 0, graphql: 0 })
  })

  test('abrir una persona desde la lista: el nombre al instante (0 REST + 1 GraphQL)', async () => {
    const { usuario } = renderizarApp('/usuarios')
    const enlace = await screen.findByRole('link', { name: 'María José Fuentes' })
    // Se cuenta desde antes del clic: con la página ya descargada, la consulta sale en el mismo clic
    const peticiones = contarPeticiones()
    await usuario.click(enlace)

    expect(await screen.findByRole('heading', { level: 1, name: 'María José Fuentes' })).toBeInTheDocument()
    expect(await screen.findAllByTestId('fila-prestamo')).toHaveLength(4)
    expect(peticiones).toEqual({ rest: 0, graphql: 1 })
  })

  test('reintentar después de un error en la primera carga: "Cargando libros…" en lugar del mensaje, y después los libros (1 REST)', async () => {
    servidor.use(http.get('*/api/libros', () => HttpResponse.json({ mensaje: 'No responde.' }, { status: 500 }), { once: true }))
    const { usuario } = renderizarApp('/libros?genero=fantasia')
    const alerta = await screen.findByRole('alert')

    const peticiones = contarPeticiones()
    const liberar = retenerSiguientesLibros()
    await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
    // RTK Query avisa a la vista del inicio de la petición en el siguiente cuadro (autoBatch), no en el mismo clic
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(screen.getByText('Cargando libros…')).toHaveRole('status')

    liberar()
    await waitFor(() => expect(tarjetas()).toHaveLength(10))
    expect(peticiones).toEqual({ rest: 1, graphql: 0 })
  })
})
