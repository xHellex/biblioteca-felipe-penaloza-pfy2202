import { screen, waitFor } from '@testing-library/react'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'

describe('rutas y plantilla', () => {
  test.each([
    ['/', 'Lecturas para Todos', 'Inicio · Lecturas para Todos'],
    ['/libros', 'Catálogo', 'Catálogo · Lecturas para Todos'],
    ['/libros/el-hobbit', 'El hobbit', 'El hobbit · Lecturas para Todos'],
    ['/usuarios', 'Personas registradas', 'Personas registradas · Lecturas para Todos'],
    ['/usuarios/u-01', 'María José Fuentes', 'María José Fuentes · Lecturas para Todos'],
    ['/otra-ruta', 'Página no encontrada', 'Página no encontrada · Lecturas para Todos'],
  ])('%s muestra su título (h1) y el de la pestaña', async (ruta, h1, pestana) => {
    renderizarApp(ruta)

    expect(await screen.findByRole('heading', { level: 1, name: h1 })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe(pestana))
  })

  test('el menú lleva a cada vista y marca la actual; el foco va al título de la página nueva', async () => {
    const { usuario } = renderizarApp('/')
    await screen.findByRole('heading', { level: 1, name: 'Lecturas para Todos' })

    await usuario.click(screen.getByRole('link', { name: 'Personas' }))
    const titulo = await screen.findByRole('heading', { level: 1, name: 'Personas registradas' })
    await waitFor(() => expect(titulo).toHaveFocus())
    expect(screen.getByRole('link', { name: 'Personas' })).toHaveAttribute('aria-current', 'page')
    expect(ubicacionActual()).toBe('/usuarios')
  })

  test('en la primera carga el foco no se mueve: queda al inicio del documento, donde empieza el lector de pantalla', async () => {
    renderizarApp('/usuarios')

    await screen.findByRole('heading', { level: 1, name: 'Personas registradas' })
    expect(document.body).toHaveFocus()
  })

  test('la 404 ofrece volver al inicio', async () => {
    renderizarApp('/no-existe')

    expect(await screen.findByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/')
  })

  test('el modo demostración se avisa en palabras de la persona y se puede quitar sin perder el resto de la URL', async () => {
    const { usuario } = renderizarApp('/libros?genero=poesia&simular=servidor')

    expect(await screen.findByText(/Modo demostración: se simula el servicio caído/)).toBeVisible()
    await usuario.click(screen.getByRole('link', { name: 'Salir del modo demostración' }))
    expect(ubicacionActual()).toBe('/libros?genero=poesia')
    expect(screen.queryByText(/Modo demostración/)).not.toBeInTheDocument()
  })

  test.each([
    ['red', 'sin conexión'],
    ['forma', 'información incompleta'],
    ['graphql', 'los préstamos sin servicio'],
    ['otra', 'una falla'],
  ])('el aviso del modo demostración dice qué se simula (?simular=%s)', async (simular, texto) => {
    renderizarApp(`/?simular=${simular}`)

    expect(await screen.findByText(`Modo demostración: se simula ${texto}.`, { exact: false })).toBeVisible()
  })

  test('el inicio lleva al catálogo y a las personas', async () => {
    renderizarApp('/')

    expect(await screen.findByRole('link', { name: 'Ver el catálogo' })).toHaveAttribute('href', '/libros')
    expect(screen.getByRole('link', { name: 'Ver las personas registradas' })).toHaveAttribute('href', '/usuarios')
  })
})
