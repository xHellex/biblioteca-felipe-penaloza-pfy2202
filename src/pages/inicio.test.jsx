import { act, screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { contarPeticiones } from '../../test/escuchas.js'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'
import { estadoPrestamo } from '../dominio/prestamos.js'
import { biblioteca } from '../mocks/datos/biblioteca.js'
import { AHORA_PRUEBAS, servidor } from '../mocks/node.js'
import { api } from '../store/api.js'

const datos = biblioteca(AHORA_PRUEBAS)
const resumen = () => screen.getByRole('region', { name: 'La biblioteca hoy' })
/** El valor que acompaña a un término de la lista de totales. */
function valorDe(termino) {
  const terminos = within(resumen()).getAllByRole('term').map((elemento) => elemento.textContent)
  return within(resumen()).getAllByRole('definition')[terminos.indexOf(termino)].textContent
}

describe('inicio con el resumen de la biblioteca (REST)', () => {
  test('muestra los totales de hoy, calculados por la API con los datos y el reloj (1 REST)', async () => {
    const peticiones = contarPeticiones()
    renderizarApp('/')

    await screen.findByRole('region', { name: 'La biblioteca hoy' })
    const sinDevolver = datos.prestamos.filter((prestamo) => !prestamo.fechaDevuelto)
    expect(valorDe('Libros')).toBe(String(datos.libros.length))
    expect(valorDe('Copias')).toBe(String(datos.libros.reduce((suma, libro) => suma + libro.copiasTotales, 0)))
    expect(valorDe('Prestadas')).toBe(String(sinDevolver.length))
    expect(valorDe('Atrasadas')).toBe(String(sinDevolver.filter((p) => estadoPrestamo(p, AHORA_PRUEBAS) === 'atrasado').length))
    expect(valorDe('Personas registradas')).toBe(String(datos.usuarios.length))
    expect(within(resumen()).getByText(/Datos al/)).toHaveTextContent('Datos al 11-12-2030')
    expect(peticiones).toEqual({ rest: 1, graphql: 0 })
  })

  test('mientras carga: "Cargando resumen…" y los accesos ya disponibles', async () => {
    renderizarApp('/')

    expect(await screen.findByText('Cargando resumen…')).toHaveRole('status')
    expect(screen.getByRole('link', { name: 'Ver el catálogo' })).toBeVisible()
    await screen.findByRole('region', { name: 'La biblioteca hoy' })
    expect(screen.queryByText('Cargando resumen…')).not.toBeInTheDocument()
  })

  test('si el resumen falla, el mensaje queda en su sección con Reintentar, y los accesos siguen', async () => {
    servidor.use(http.get('*/api/resumen', () => HttpResponse.json({ mensaje: 'No responde.' }, { status: 500 }), { once: true }))
    const { usuario } = renderizarApp('/')

    const alerta = await screen.findByRole('alert')
    expect(screen.getByRole('link', { name: 'Ver las personas registradas' })).toBeVisible()
    await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('region', { name: 'La biblioteca hoy' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('si falla una nueva petición del resumen, no quedan a la vista los totales anteriores: solo el mensaje', async () => {
    const { store } = renderizarApp('/')
    await screen.findByRole('region', { name: 'La biblioteca hoy' })

    servidor.use(http.get('*/api/resumen', () => HttpResponse.json({ mensaje: 'No responde.' }, { status: 500 }), { once: true }))
    await act(() => store.dispatch(api.endpoints.resumen.initiate({ simular: undefined }, { forceRefetch: true })))
    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio tuvo un problema')
    expect(screen.queryByRole('region', { name: 'La biblioteca hoy' })).not.toBeInTheDocument()
  })

  test('el modo demostración también llega al resumen (?simular=servidor)', async () => {
    renderizarApp('/?simular=servidor')

    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio tuvo un problema')
    expect(screen.queryByRole('region', { name: 'La biblioteca hoy' })).not.toBeInTheDocument()
  })

  test('volver al inicio usa la caché: el resumen al instante, sin pedir de nuevo (0 REST)', async () => {
    const { usuario } = renderizarApp('/')
    await screen.findByRole('region', { name: 'La biblioteca hoy' })
    await usuario.click(screen.getByRole('link', { name: 'Ver el catálogo' }))
    await screen.findByRole('heading', { level: 1, name: 'Catálogo' })

    const peticiones = contarPeticiones()
    await usuario.click(screen.getByRole('link', { name: 'Inicio' }))
    expect(await screen.findByRole('region', { name: 'La biblioteca hoy' })).toBeInTheDocument()
    await waitFor(() => expect(ubicacionActual()).toBe('/'))
    expect(peticiones).toEqual({ rest: 0, graphql: 0 })
  })
})
