import { screen, waitFor, within } from '@testing-library/react'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'

const tarjetas = () => screen.queryAllByTestId('tarjeta-libro')

describe('flujos de integración (store real, Apollo, MSW y rutas)', () => {
  test('RF2 y RF1: catálogo → género → 10 libros y el aviso → buscar → libro y prestatarios → persona → préstamos con fechas → atrasados', async () => {
    const { usuario } = renderizarApp('/libros')
    expect(await screen.findByText('Elige un género para ver sus libros.')).toBeVisible()

    await usuario.selectOptions(await screen.findByRole('combobox', { name: 'Género' }), 'fantasia')
    await waitFor(() => expect(tarjetas()).toHaveLength(10))
    expect(screen.getByText(/Mostrando 10 de 13 libros/)).toBeVisible()
    expect(ubicacionActual()).toBe('/libros?genero=fantasia')
    const hobbit = screen.getByRole('article', { name: 'El hobbit' })
    expect(hobbit).toHaveTextContent('ISBN 9789560000019')
    expect(hobbit).toHaveTextContent('1 de 3 disponibles')

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar por título o autor' }), 'tolkien')
    expect(tarjetas()).toHaveLength(4)
    // El aviso del límite habla de lo que entregó la API, no de lo que deja la búsqueda
    expect(screen.getByText(/Mostrando 10 de 13 libros/)).toBeVisible()

    await usuario.click(screen.getByRole('link', { name: 'El hobbit' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'El hobbit' })).toBeInTheDocument()
    const filas = await screen.findAllByTestId('fila-prestatario')
    expect(filas.map((fila) => within(fila).getByRole('link').textContent)).toEqual(['Camila Soto', 'María José Fuentes'])
    expect(screen.getByText('1 de 3 disponibles')).toBeVisible()

    await usuario.click(screen.getByRole('link', { name: 'María José Fuentes' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'María José Fuentes' })).toBeInTheDocument()
    const prestamos = await screen.findAllByTestId('fila-prestamo')
    expect(prestamos).toHaveLength(4)
    expect(prestamos[0]).toHaveTextContent('El hobbit')
    expect(prestamos[0]).toHaveTextContent('9789560000019')
    expect(prestamos[0]).toHaveTextContent('01-12-2030')
    expect(prestamos[0]).toHaveTextContent('15-12-2030')

    // Cada opción del filtro dice cuántos préstamos muestra
    expect(screen.getAllByRole('button', { pressed: false }).concat(screen.getAllByRole('button', { pressed: true }))
      .map((boton) => boton.textContent).sort()).toEqual(['Al día (1)', 'Atrasados (1)', 'Todos (4)'])
    await usuario.click(screen.getByRole('button', { name: 'Atrasados (1)' }))
    const atrasados = screen.getAllByTestId('fila-prestamo')
    expect(atrasados).toHaveLength(1)
    expect(atrasados[0]).toHaveTextContent('Cien años de soledad')
    expect(within(atrasados[0]).getByText('Atrasado')).toBeVisible()
  })

  test('el género elegido se conserva al ir a otra vista y volver con el menú', async () => {
    const { usuario } = renderizarApp('/libros')
    await usuario.selectOptions(await screen.findByRole('combobox', { name: 'Género' }), 'poesia')
    await waitFor(() => expect(tarjetas()).toHaveLength(6))

    await usuario.click(screen.getByRole('link', { name: 'Personas' }))
    await screen.findByRole('heading', { level: 1, name: 'Personas registradas' })
    await usuario.click(screen.getByRole('link', { name: 'Catálogo' }))

    expect(await screen.findByRole('combobox', { name: 'Género' })).toHaveValue('poesia')
    expect(ubicacionActual()).toBe('/libros?genero=poesia')
    expect(tarjetas()).toHaveLength(6)
  })

  test('un género sin libros y una búsqueda sin resultados tienen su estado vacío', async () => {
    const { usuario } = renderizarApp('/libros?genero=teatro')
    expect(await screen.findByText('Este género no tiene libros todavía')).toBeVisible()

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Género' }), 'poesia')
    await waitFor(() => expect(tarjetas()).toHaveLength(6))
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar por título o autor' }), 'borges')
    expect(screen.getByText('Ningún libro coincide con "borges"')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Limpiar la búsqueda' }))
    expect(tarjetas()).toHaveLength(6)
  })

  test('la lista de personas → una persona sin préstamos (estado vacío)', async () => {
    const { usuario } = renderizarApp('/usuarios')
    expect(await screen.findAllByTestId('fila-usuario')).toHaveLength(12)

    await usuario.click(screen.getByRole('link', { name: 'Ignacio Vega' }))
    expect(await screen.findByText('Ignacio Vega no tiene préstamos')).toBeVisible()
  })

  test('el filtro sin resultados dice qué falta', async () => {
    const { usuario } = renderizarApp('/usuarios/u-02')
    await screen.findAllByTestId('fila-prestamo')

    await usuario.click(screen.getByRole('button', { name: 'Atrasados (0)' }))
    expect(screen.getByText('No tiene préstamos atrasados')).toBeVisible()
  })
})

describe('errores aislados', () => {
  test('GraphQL caído (?simular=graphql): el libro se ve y solo la sección de prestatarios muestra el error, con Reintentar', async () => {
    renderizarApp('/libros/el-hobbit?simular=graphql')

    expect(await screen.findByRole('heading', { level: 1, name: 'El hobbit' })).toBeInTheDocument()
    const seccion = screen.getByRole('region', { name: 'Quién tiene el libro' })
    expect(await within(seccion).findByRole('alert')).toHaveTextContent('El servicio tuvo un problema')
    expect(within(seccion).getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  test('REST caído (?simular=servidor): el encabezado muestra el error y los prestatarios se ven igual', async () => {
    renderizarApp('/libros/el-hobbit?simular=servidor')

    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio tuvo un problema')
    expect(await screen.findAllByTestId('fila-prestatario')).toHaveLength(2)
  })

  test('un libro que no existe: mensaje sin Reintentar, con un enlace al catálogo', async () => {
    renderizarApp('/libros/no-existe')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos lo que buscas')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver el catálogo' })).toHaveAttribute('href', '/libros')
    expect(screen.queryByRole('region', { name: 'Quién tiene el libro' })).not.toBeInTheDocument()
  })

  test('una persona que no existe: mensaje sin Reintentar, con un enlace a la lista', async () => {
    renderizarApp('/usuarios/u-99')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos lo que buscas')
    expect(screen.getByRole('link', { name: 'Ver las personas registradas' })).toHaveAttribute('href', '/usuarios')
  })

  test('los géneros caídos (?simular=red): el mensaje con Reintentar en lugar del selector', async () => {
    renderizarApp('/libros?simular=red')

    expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión')
    expect(screen.queryByRole('combobox', { name: 'Género' })).not.toBeInTheDocument()
  })

  test('la lista de personas con una respuesta de forma inesperada (?simular=forma)', async () => {
    renderizarApp('/usuarios?simular=forma')

    expect(await screen.findByRole('alert')).toHaveTextContent('Recibimos información incompleta')
  })
})
