import { screen, waitFor } from '@testing-library/react'
import { GraphQLHandler, HttpHandler } from 'msw'
import { renderizarApp } from '../../test/renderizar.jsx'
import { crearHandlers } from '../mocks/handlers/index.js'

/*
 * El caso pide un sistema de consulta, sin inicio de sesión y de solo lectura. Estas pruebas lo
 * comprueban en cada vista y en la API simulada: si alguien agrega un formulario, un botón que
 * modifique datos o una ruta que escriba, fallan.
 */

const RUTAS = [
  ['el inicio', '/', 'Lecturas para Todos'],
  ['el catálogo', '/libros?genero=fantasia', 'Catálogo'],
  ['un libro', '/libros/el-hobbit', 'El hobbit'],
  ['las personas', '/usuarios', 'Personas registradas'],
  ['una persona', '/usuarios/u-01', 'María José Fuentes'],
]
const ACCIONES_QUE_MODIFICAN = /iniciar sesión|ingresar|registrarse|contraseña|crear|agregar|añadir|nuevo|nueva|editar|modificar|guardar|eliminar|borrar|quitar|prestar|devolver|reservar/i

describe('sin inicio de sesión y de solo lectura', () => {
  test.each(RUTAS)('%s no pide iniciar sesión ni ofrece acciones que modifiquen datos', async (_vista, ruta, h1) => {
    renderizarApp(ruta)
    await screen.findByRole('heading', { level: 1, name: h1 })
    // Espera a que termine de cargar cada sección: sin avisos de carga a la vista
    await waitFor(() => expect(screen.queryByText(/^Cargando/)).not.toBeInTheDocument())

    // Sin campos para escribir datos ni contraseñas: los únicos controles son de consulta (el género, la
    // búsqueda, que es un searchbox, y el filtro)
    expect(screen.queryAllByRole('textbox')).toEqual([])
    expect(screen.queryByLabelText(/contraseña|clave/i)).not.toBeInTheDocument()
    const botones = screen.queryAllByRole('button').map((boton) => boton.textContent)
    expect(botones.filter((texto) => ACCIONES_QUE_MODIFICAN.test(texto))).toEqual([])
    const enlaces = screen.getAllByRole('link').map((enlace) => enlace.textContent)
    expect(enlaces.filter((texto) => ACCIONES_QUE_MODIFICAN.test(texto))).toEqual([])
  })

  test('la API simulada solo lee: REST solo con GET y GraphQL solo con consultas, sin mutaciones', () => {
    const handlers = crearHandlers({ reloj: () => new Date() })
    const rest = handlers.filter((handler) => handler instanceof HttpHandler)
    const graphql = handlers.filter((handler) => handler instanceof GraphQLHandler)

    expect(rest.length).toBeGreaterThan(0)
    expect(rest.map((handler) => handler.info.method)).toEqual(rest.map(() => 'GET'))
    expect(graphql.length).toBeGreaterThan(0)
    expect(graphql.map((handler) => handler.info.operationType)).toEqual(graphql.map(() => 'query'))
  })
})
