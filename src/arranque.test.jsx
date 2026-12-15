import { act, screen } from '@testing-library/react'
import { iniciarAplicacion } from './arranque.jsx'
import { worker as workerDelNavegador } from './mocks/browser.js'
import * as registro from './utils/registro.js'

// El worker real de MSW solo funciona en un navegador: en Jest se reemplaza por uno falso
jest.mock('./mocks/browser.js', () => ({ worker: { start: jest.fn() } }))

const NAVEGADOR_CON_SW = { serviceWorker: {} }
let raiz

function contenedorNuevo() {
  const contenedor = document.createElement('div')
  document.body.append(contenedor)
  return contenedor
}

async function arrancar(opciones) {
  let resultado
  await act(async () => {
    resultado = await iniciarAplicacion({ contenedor: contenedorNuevo(), navegador: NAVEGADOR_CON_SW, ...opciones })
  })
  raiz = resultado.raiz
  return resultado
}

afterEach(() => {
  act(() => raiz?.unmount())
  raiz = undefined
  document.body.replaceChildren()
})

describe('iniciarAplicacion', () => {
  test('inicia la API simulada en la ruta base y después muestra la app', async () => {
    const worker = { start: jest.fn().mockResolvedValue(undefined) }

    const { estado } = await arrancar({ obtenerWorker: async () => worker, modo: 'development', base: '/' })

    expect(estado).toBe('lista')
    expect(worker.start).toHaveBeenCalledWith(expect.objectContaining({
      quiet: false,
      serviceWorker: { url: '/mockServiceWorker.js', options: { scope: '/' } },
    }))
    expect(worker.start.mock.calls[0][0].onUnhandledRequest).toEqual(expect.any(Function))
    expect(screen.getByRole('heading', { level: 1, name: 'Lecturas para Todos' })).toBeInTheDocument()
  })

  test('en producción inicia la API simulada en silencio y bajo la ruta base del sitio', async () => {
    const worker = { start: jest.fn().mockResolvedValue(undefined) }

    await arrancar({ obtenerWorker: async () => worker, modo: 'production', base: '/biblioteca/' })

    expect(worker.start).toHaveBeenCalledWith({
      onUnhandledRequest: 'bypass',
      quiet: true,
      serviceWorker: { url: '/biblioteca/mockServiceWorker.js', options: { scope: '/biblioteca/' } },
    })
  })

  test('si la API simulada no inicia, muestra el aviso para la persona y registra el detalle técnico', async () => {
    const fallo = new Error('Failed to register a ServiceWorker')
    const espia = jest.spyOn(registro, 'registrarFallo')
    const worker = { start: jest.fn().mockRejectedValue(fallo) }

    const { estado } = await arrancar({ obtenerWorker: async () => worker, modo: 'development', base: '/' })

    expect(estado).toBe('falla')
    expect(screen.getByRole('heading', { level: 1, name: 'No pudimos abrir la biblioteca' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Lecturas para Todos' })).not.toBeInTheDocument()
    expect(espia).toHaveBeenCalledWith('iniciar la API simulada', fallo)
  })

  test('en un navegador sin Service Worker muestra su aviso y no intenta iniciar la API simulada', async () => {
    const obtenerWorker = jest.fn()

    const { estado } = await arrancar({ obtenerWorker, navegador: {} })

    expect(estado).toBe('navegador')
    expect(screen.getByRole('heading', { level: 1, name: 'Este navegador no puede abrir la biblioteca' })).toBeInTheDocument()
    expect(obtenerWorker).not.toHaveBeenCalled()
  })
})

describe('iniciarAplicacion con sus valores por defecto (como la llama main.jsx)', () => {
  test('en el navegador de las pruebas, que no tiene Service Worker, muestra su aviso', async () => {
    let resultado
    await act(async () => {
      resultado = await iniciarAplicacion({ contenedor: contenedorNuevo() })
    })
    raiz = resultado.raiz

    expect(resultado.estado).toBe('navegador')
  })

  test('con Service Worker carga el worker de src/mocks/browser.js y lo inicia en la ruta base', async () => {
    workerDelNavegador.start.mockResolvedValue(undefined)

    const { estado } = await arrancar({})

    expect(estado).toBe('lista')
    expect(workerDelNavegador.start).toHaveBeenCalledWith(expect.objectContaining({
      onUnhandledRequest: 'bypass',
      serviceWorker: { url: '/mockServiceWorker.js', options: { scope: '/' } },
    }))
  })
})
