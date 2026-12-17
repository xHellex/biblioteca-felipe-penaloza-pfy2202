import { act, renderHook, waitFor } from '@testing-library/react'
import { graphql, HttpResponse } from 'msw'
import { envoltorioApollo } from '../../test/envoltorio.jsx'
import { contarPeticiones } from '../../test/escuchas.js'
import { crearClienteApollo } from '../graphql/cliente.js'
import { servidor } from '../mocks/node.js'
import { permiteReintento } from '../services/mensajes.js'
import * as registro from '../utils/registro.js'
import { usePrestamosDeUsuario, usePrestatariosDeLibro } from './useConsultaGraphql.js'

/** Monta el hook de los préstamos con un cliente Apollo nuevo, salvo que la prueba pase uno. */
const renderizar = (id, opciones, cliente) => renderHook((props) => usePrestamosDeUsuario(props.id, props.opciones), {
  initialProps: { id, opciones },
  wrapper: envoltorioApollo(cliente),
})

/** Anota el encabezado x-simular de cada consulta y deja que responda el handler normal. */
function anotarEncabezados() {
  const encabezados = []
  servidor.use(graphql.query('PrestamosDeUsuario', ({ request }) => {
    encabezados.push(request.headers.get('x-simular'))
  }))
  return encabezados
}

/** La siguiente consulta espera hasta que la prueba la libere: así se alcanza a ver el estado intermedio. */
function retenerSiguienteConsulta() {
  let liberar
  const enEspera = new Promise((resolver) => {
    liberar = resolver
  })
  servidor.use(graphql.query('PrestamosDeUsuario', () => enEspera, { once: true }))
  // Al liberarla sin respuesta, la atiende el handler siguiente
  return () => liberar(undefined)
}

const FORMA_INESPERADA = { data: { usuario: { __typename: 'Usuario', id: 'u-01', nombre: null, tipo: 'estudiante', prestamos: [] } } }

describe('usePrestamosDeUsuario y usePrestatariosDeLibro', () => {
  test('primera carga: cargando sin datos, y luego el usuario con sus préstamos', async () => {
    const { result } = renderizar('u-01')
    expect(result.current).toMatchObject({ cargando: true, actualizando: false, datos: null, error: null })

    await waitFor(() => expect(result.current.datos).not.toBeNull())
    expect(result.current).toMatchObject({ cargando: false, actualizando: false, error: null })
    expect(result.current.datos).toMatchObject({ id: 'u-01', nombre: 'María José Fuentes' })
    expect(result.current.datos.prestamos).toHaveLength(4)
  })

  test('el libro con sus copias y prestatarios', async () => {
    const { result } = renderHook(() => usePrestatariosDeLibro('cien-anios-de-soledad'), { wrapper: envoltorioApollo() })

    await waitFor(() => expect(result.current.datos).not.toBeNull())
    expect(result.current.datos).toMatchObject({ copiasDisponibles: 0, copiasPrestadas: 2 })
    expect(result.current.datos.prestamosActivos).toHaveLength(2)
  })

  test('volver a un usuario ya consultado responde desde la caché de Apollo, sin peticiones', async () => {
    const { result, rerender } = renderizar('u-01')
    await waitFor(() => expect(result.current.datos).not.toBeNull())

    const peticiones = contarPeticiones()
    rerender({ id: 'u-02' })
    await waitFor(() => expect(result.current.datos?.id).toBe('u-02'))
    rerender({ id: 'u-01' })

    expect(result.current).toMatchObject({ cargando: false, actualizando: false })
    expect(result.current.datos.id).toBe('u-01')
    expect(peticiones.graphql).toBe(1)
  })

  test('recargar con datos a la vista: actualizando con los datos anteriores, sin volver a cargando', async () => {
    const { result } = renderizar('u-01')
    await waitFor(() => expect(result.current.datos).not.toBeNull())
    const anteriores = result.current.datos
    const liberar = retenerSiguienteConsulta()

    act(() => {
      result.current.recargar()
    })
    await waitFor(() => expect(result.current.actualizando).toBe(true))
    expect(result.current).toMatchObject({ cargando: false, datos: anteriores, error: null })

    liberar()
    await waitFor(() => expect(result.current.actualizando).toBe(false))
  })

  test('recargar devuelve una promesa: al esperarla, la recarga ya terminó', async () => {
    const { result } = renderizar('u-01')
    await waitFor(() => expect(result.current.datos).not.toBeNull())
    const peticiones = contarPeticiones()

    await act(async () => {
      await expect(result.current.recargar()).resolves.toBeUndefined()
    })

    expect(peticiones.graphql).toBe(1)
    expect(result.current).toMatchObject({ actualizando: false, cargando: false, error: null })
    expect(result.current.datos.id).toBe('u-01')
  })

  test('con error, await recargar() no lanza: el error llega por error, como en la primera carga', async () => {
    const { result } = renderizar('u-01', { simular: 'graphql' })
    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))

    let promesa
    await act(async () => {
      promesa = result.current.recargar()
      await expect(promesa).resolves.toBeUndefined()
    })

    expect(promesa).toBeInstanceOf(Promise)
    expect(result.current.error).toMatchObject({ tipo: 'servidor' })
    expect(result.current.cargando).toBe(false)
  })

  test('un usuario inexistente (usuario: null) es no-encontrado, sin Reintentar', async () => {
    const { result } = renderizar('u-99')

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'no-encontrado' }))
    expect(result.current.datos).toBeNull()
    expect(permiteReintento(result.current.error)).toBe(false)
  })

  test('una respuesta con forma inesperada es un error de respuesta, registrado una vez', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    servidor.use(graphql.query('PrestamosDeUsuario', () => HttpResponse.json(FORMA_INESPERADA)))
    const { result } = renderizar('u-01')

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'respuesta' }))
    expect(espia).toHaveBeenCalledTimes(1)
  })

  test('al reintentar después de una respuesta con forma inesperada, el error se oculta mientras carga', async () => {
    servidor.use(graphql.query('PrestamosDeUsuario', () => HttpResponse.json(FORMA_INESPERADA), { once: true }))
    const { result } = renderizar('u-01')
    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'respuesta' }))
    const liberar = retenerSiguienteConsulta()

    act(() => {
      result.current.recargar()
    })
    await waitFor(() => expect(result.current.cargando).toBe(true))
    expect(result.current.error).toBeNull()

    liberar()
    await waitFor(() => expect(result.current.datos?.id).toBe('u-01'))
  })

  test('sin modo demostración no envía el encabezado x-simular', async () => {
    const encabezados = anotarEncabezados()
    const { result } = renderizar('u-01')

    await waitFor(() => expect(result.current.datos).not.toBeNull())
    expect(encabezados).toEqual([null])
  })
})

describe('modo demostración en Apollo (la solución de S8: encabezado x-simular y network-only)', () => {
  test('con simular=graphql envía el encabezado x-simular y el error es de servidor, con Reintentar, registrado una vez', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    const encabezados = anotarEncabezados()
    const { result } = renderizar('u-01', { simular: 'graphql' })

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))
    expect(encabezados).toEqual(['graphql'])
    expect(result.current.error.message).toMatch(/no está disponible/)
    expect(permiteReintento(result.current.error)).toBe(true)
    expect(espia).toHaveBeenCalledTimes(1)
  })

  test('la caché no tapa el error simulado: con el usuario ya guardado, el modo demostración igual pide y muestra el error', async () => {
    const cliente = crearClienteApollo()
    const { result: primera, unmount } = renderizar('u-01', undefined, cliente)
    await waitFor(() => expect(primera.current.datos).not.toBeNull())
    unmount()
    const encabezados = anotarEncabezados()

    const { result } = renderizar('u-01', { simular: 'graphql' }, cliente)

    // Con cache-first respondería la caché, sin petición ni error: el modo demostración no se vería
    expect(result.current.datos).toBeNull()
    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))
    expect(result.current.datos).toBeNull()
    expect(encabezados).toEqual(['graphql'])
  })

  test('activar el modo demostración con los datos a la vista también pide de nuevo y muestra el error', async () => {
    const { result, rerender } = renderizar('u-01')
    await waitFor(() => expect(result.current.datos).not.toBeNull())
    const encabezados = anotarEncabezados()

    rerender({ id: 'u-01', opciones: { simular: 'graphql' } })

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))
    expect(result.current.datos).toBeNull()
    expect(encabezados).toEqual(['graphql'])

    // Al quitar el modo demostración vuelven los datos guardados, sin otra petición
    rerender({ id: 'u-01' })
    await waitFor(() => expect(result.current.datos?.id).toBe('u-01'))
    expect(result.current.error).toBeNull()
    expect(encabezados).toEqual(['graphql'])
  })

  test('un Reintentar que vuelve a fallar queda registrado y no deja una promesa rechazada sin manejar', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    const encabezados = anotarEncabezados()
    const { result } = renderizar('u-01', { simular: 'graphql' })
    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))
    espia.mockClear()
    const liberar = retenerSiguienteConsulta()

    // Como el botón Reintentar: se llama sin esperar la promesa, que nadie más va a manejar
    act(() => {
      result.current.recargar()
    })
    await waitFor(() => expect(result.current.cargando).toBe(true))
    expect(result.current.error).toBeNull()

    liberar()
    await waitFor(() => expect(espia).toHaveBeenCalledTimes(1))
    expect(result.current.error).toMatchObject({ tipo: 'servidor' })
    expect(encabezados).toEqual(['graphql', 'graphql'])
  })
})
