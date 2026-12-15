import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider, useStore } from 'react-redux'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { crearStore } from '../store/index.js'
import { generoElegido } from '../store/filtrosSlice.js'
import { useGeneroEnUrl } from './useGeneroEnUrl.js'

// El género que tiene el store justo después de elegirGenero, dentro del mismo manejador
const leidosEnElManejador = []

/** Un catálogo mínimo: el género del store, la URL y los controles de la persona y del navegador. */
function Catalogo() {
  const [generoId, elegirGenero] = useGeneroEnUrl()
  const store = useStore()
  const { search } = useLocation()
  const navegar = useNavigate()
  return (
    <>
      <p>Género: {generoId ?? 'ninguno'}</p>
      <p>URL: {search}</p>
      <button type="button" onClick={() => elegirGenero('poesia')}>Poesía</button>
      <button type="button" onClick={() => elegirGenero('historia')}>Historia</button>
      <button type="button" onClick={() => elegirGenero(null)}>Todos</button>
      <button
        type="button"
        onClick={() => {
          elegirGenero('teatro')
          leidosEnElManejador.push(store.getState().filtros.generoId)
        }}
      >
        Teatro
      </button>
      <button type="button" onClick={() => navegar(-1)}>Atrás</button>
      <button type="button" onClick={() => navegar(1)}>Adelante</button>
    </>
  )
}

/** Monta el catálogo en una URL, con un store nuevo, y cuenta las acciones generoElegido. */
function montar(url, estadoInicial) {
  const store = crearStore(estadoInicial)
  const dispatch = jest.spyOn(store, 'dispatch')
  render(<Provider store={store}><MemoryRouter initialEntries={[url]}><Catalogo /></MemoryRouter></Provider>)
  const despachos = () => dispatch.mock.calls.filter(([accion]) => accion.type === generoElegido.type).map(([accion]) => accion.payload)
  return { store, despachos, usuario: userEvent.setup() }
}
const conGenero = (generoId) => ({ filtros: { generoId, busqueda: '', estadoPrestamos: 'todos' } })

describe('useGeneroEnUrl: Redux y la URL sincronizados, sin ciclos', () => {
  test('al cargar (o recargar) la página, la URL inicializa el store con un solo despacho', () => {
    const { store, despachos } = montar('/libros?genero=poesia')

    expect(screen.getByText('Género: poesia')).toBeInTheDocument()
    expect(store.getState().filtros.generoId).toBe('poesia')
    expect(despachos()).toEqual(['poesia'])
  })

  test('si el store ya tiene el género de la URL, no despacha', () => {
    const { despachos } = montar('/libros?genero=poesia', conGenero('poesia'))

    expect(despachos()).toEqual([])
  })

  test('sin género en la URL y sin género en el store, no despacha', () => {
    const { despachos } = montar('/libros')

    expect(despachos()).toEqual([])
  })

  test('elegir un género despacha una sola vez y actualiza la URL', async () => {
    const { store, despachos, usuario } = montar('/libros')

    await usuario.click(screen.getByRole('button', { name: 'Poesía' }))

    expect(screen.getByText('URL: ?genero=poesia')).toBeInTheDocument()
    expect(store.getState().filtros.generoId).toBe('poesia')
    expect(despachos()).toEqual(['poesia'])
  })

  test('el manejador despacha en el momento: el store ya tiene el género antes de que cambie la URL', async () => {
    leidosEnElManejador.length = 0
    const { despachos, usuario } = montar('/libros')

    await usuario.click(screen.getByRole('button', { name: 'Teatro' }))

    expect(leidosEnElManejador).toEqual(['teatro'])
    expect(screen.getByText('URL: ?genero=teatro')).toBeInTheDocument()
    expect(despachos()).toEqual(['teatro'])
  })

  test('cambiar de género, también varias veces, despacha una vez por cambio', async () => {
    const { despachos, usuario } = montar('/libros?genero=poesia')

    await usuario.click(screen.getByRole('button', { name: 'Historia' }))
    await usuario.click(screen.getByRole('button', { name: 'Poesía' }))

    expect(screen.getByText('URL: ?genero=poesia')).toBeInTheDocument()
    expect(despachos()).toEqual(['poesia', 'historia', 'poesia'])
  })

  test('la URL se actualiza sobre una copia: conserva los demás parámetros', async () => {
    const { usuario } = montar('/libros?simular=red&genero=poesia')

    await usuario.click(screen.getByRole('button', { name: 'Historia' }))
    expect(screen.getByText('URL: ?simular=red&genero=historia')).toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Todos' }))
    expect(screen.getByText('URL: ?simular=red')).toBeInTheDocument()
    expect(screen.getByText('Género: ninguno')).toBeInTheDocument()
  })

  test('atrás y adelante del navegador llevan el store al género de la URL, con un despacho cada vez', async () => {
    const { store, despachos, usuario } = montar('/libros')
    await usuario.click(screen.getByRole('button', { name: 'Poesía' }))
    await usuario.click(screen.getByRole('button', { name: 'Historia' }))

    await usuario.click(screen.getByRole('button', { name: 'Atrás' }))
    expect(screen.getByText('Género: poesia')).toBeInTheDocument()
    expect(despachos()).toEqual(['poesia', 'historia', 'poesia'])

    await usuario.click(screen.getByRole('button', { name: 'Atrás' }))
    expect(screen.getByText('Género: ninguno')).toBeInTheDocument()
    expect(store.getState().filtros.generoId).toBeNull()

    await usuario.click(screen.getByRole('button', { name: 'Adelante' }))
    expect(screen.getByText('Género: poesia')).toBeInTheDocument()
    expect(despachos()).toEqual(['poesia', 'historia', 'poesia', null, 'poesia'])
  })
})
