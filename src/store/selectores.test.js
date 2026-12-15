import {
  contarPorFiltro,
  normalizar, seleccionarBusqueda, seleccionarEstadoPrestamos, seleccionarGeneroId,
  seleccionarLibrosFiltrados, seleccionarPrestamosFiltrados,
} from './selectores.js'

const conFiltros = (filtros) => ({ filtros: { generoId: null, busqueda: '', estadoPrestamos: 'todos', ...filtros } })
const libros = [
  { id: 'altazor', titulo: 'Altazor', autor: 'Vicente Huidobro' },
  { id: 'desolacion', titulo: 'Desolación', autor: 'Gabriela Mistral' },
  { id: 'tala', titulo: 'Tala', autor: 'Gabriela Mistral' },
]
// El estado lo calcula la API (estadoPrestamo con su reloj); el selector solo filtra
const prestamos = [
  { id: 'p1', estado: 'activo' },
  { id: 'p2', estado: 'activo' },
  { id: 'p3', estado: 'atrasado' },
  { id: 'p4', estado: 'devuelto' },
]

describe('selectores simples', () => {
  test('leen cada filtro del store', () => {
    const estado = conFiltros({ generoId: 'poesia', busqueda: 'mistral', estadoPrestamos: 'alDia' })
    expect(seleccionarGeneroId(estado)).toBe('poesia')
    expect(seleccionarBusqueda(estado)).toBe('mistral')
    expect(seleccionarEstadoPrestamos(estado)).toBe('alDia')
  })
})

describe('normalizar: la búsqueda ignora mayúsculas, tildes y espacios de los extremos', () => {
  test.each([['  DESOLACIÓN ', 'desolacion'], ['Peñaloza', 'penaloza'], ['Ünïcödé', 'unicode'], ['', '']])('%j → %j', (texto, esperado) => {
    expect(normalizar(texto)).toBe(esperado)
  })
})

describe('seleccionarLibrosFiltrados(estado, libros)', () => {
  test('sin búsqueda, todos los libros', () => {
    expect(seleccionarLibrosFiltrados(conFiltros({}), libros)).toEqual(libros)
  })

  test('busca en el título y en el autor, sin importar mayúsculas ni tildes', () => {
    const ids = (busqueda) => seleccionarLibrosFiltrados(conFiltros({ busqueda }), libros).map((libro) => libro.id)
    expect(ids('desolacion')).toEqual(['desolacion'])
    expect(ids('  MISTRAL ')).toEqual(['desolacion', 'tala'])
    expect(ids('huidobro')).toEqual(['altazor'])
    expect(ids('neruda')).toEqual([])
  })

  test('mientras llegan los datos (sin libros) devuelve una lista vacía', () => {
    expect(seleccionarLibrosFiltrados(conFiltros({ busqueda: 'tala' }), undefined)).toEqual([])
  })

  test('está memoizado: con los mismos datos y la misma búsqueda devuelve la misma lista, sin recalcular', () => {
    const estado = conFiltros({ busqueda: 'mistral' })
    const antes = seleccionarLibrosFiltrados.recomputations()
    const primera = seleccionarLibrosFiltrados(estado, libros)

    // Otro filtro cambia (el estado de los préstamos): la lista no se recalcula
    expect(seleccionarLibrosFiltrados({ filtros: { ...estado.filtros, estadoPrestamos: 'alDia' } }, libros)).toBe(primera)
    expect(seleccionarLibrosFiltrados.recomputations() - antes).toBe(1)

    seleccionarLibrosFiltrados(conFiltros({ busqueda: 'tala' }), libros)
    expect(seleccionarLibrosFiltrados.recomputations() - antes).toBe(2)
  })
})

describe('contarPorFiltro(prestamos): cuántos muestra cada opción del filtro', () => {
  test('todos, al día y atrasados (los devueltos solo cuentan en todos)', () => {
    expect(contarPorFiltro(prestamos)).toEqual({ todos: 4, alDia: 2, atrasados: 1 })
  })

  test('sin préstamos, todo en cero', () => {
    expect(contarPorFiltro([])).toEqual({ todos: 0, alDia: 0, atrasados: 0 })
  })
})

describe('seleccionarPrestamosFiltrados(estado, prestamos)', () => {
  const ids = (estadoPrestamos) => seleccionarPrestamosFiltrados(conFiltros({ estadoPrestamos }), prestamos).map(({ id }) => id)

  test('todos: los préstamos tal como llegan, con el estado que calculó la API', () => {
    expect(seleccionarPrestamosFiltrados(conFiltros({}), prestamos)).toEqual(prestamos)
  })

  test('al día: los que están dentro del plazo', () => {
    expect(ids('alDia')).toEqual(['p1', 'p2'])
  })

  test('atrasados: los que no volvieron y ya vencieron', () => {
    expect(ids('atrasados')).toEqual(['p3'])
  })

  test('mientras llegan los datos devuelve una lista vacía', () => {
    expect(seleccionarPrestamosFiltrados(conFiltros({}), undefined)).toEqual([])
  })

  test('está memoizado con los mismos préstamos y el mismo filtro', () => {
    const estado = conFiltros({ estadoPrestamos: 'atrasados' })
    const primera = seleccionarPrestamosFiltrados(estado, prestamos)

    expect(seleccionarPrestamosFiltrados({ filtros: { ...estado.filtros, busqueda: 'otra' } }, prestamos)).toBe(primera)
  })
})
