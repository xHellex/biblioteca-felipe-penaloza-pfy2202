import { AHORA_PRUEBAS } from '../mocks/node.js'
import {
  normalizar, seleccionarBusqueda, seleccionarEstadoPrestamos, seleccionarGeneroId,
  seleccionarLibrosFiltrados, seleccionarPrestamosFiltrados,
} from './selectores.js'

const conFiltros = (filtros) => ({ filtros: { generoId: null, busqueda: '', estadoPrestamos: 'todos', ...filtros } })
const libros = [
  { id: 'altazor', titulo: 'Altazor', autor: 'Vicente Huidobro' },
  { id: 'desolacion', titulo: 'Desolación', autor: 'Gabriela Mistral' },
  { id: 'tala', titulo: 'Tala', autor: 'Gabriela Mistral' },
]
// Hoy en las pruebas: 2030-12-11
const prestamos = [
  { id: 'p1', fechaDevolucionPrevista: '2030-12-12', fechaDevuelto: null },
  { id: 'p2', fechaDevolucionPrevista: '2030-12-11', fechaDevuelto: null },
  { id: 'p3', fechaDevolucionPrevista: '2030-12-10', fechaDevuelto: null },
  { id: 'p4', fechaDevolucionPrevista: '2030-11-01', fechaDevuelto: '2030-11-03' },
]

describe('selectores simples', () => {
  test('leen cada filtro del store', () => {
    const estado = conFiltros({ generoId: 'poesia', busqueda: 'mistral', estadoPrestamos: 'activos' })
    expect(seleccionarGeneroId(estado)).toBe('poesia')
    expect(seleccionarBusqueda(estado)).toBe('mistral')
    expect(seleccionarEstadoPrestamos(estado)).toBe('activos')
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
    expect(seleccionarLibrosFiltrados({ filtros: { ...estado.filtros, estadoPrestamos: 'activos' } }, libros)).toBe(primera)
    expect(seleccionarLibrosFiltrados.recomputations() - antes).toBe(1)

    seleccionarLibrosFiltrados(conFiltros({ busqueda: 'tala' }), libros)
    expect(seleccionarLibrosFiltrados.recomputations() - antes).toBe(2)
  })
})

describe('seleccionarPrestamosFiltrados(estado, prestamos, ahora)', () => {
  const ids = (estadoPrestamos) => seleccionarPrestamosFiltrados(conFiltros({ estadoPrestamos }), prestamos, AHORA_PRUEBAS)
    .map(({ id, estado }) => `${id}:${estado}`)

  test('agrega a cada préstamo su estado, calculado con el reloj recibido', () => {
    expect(ids('todos')).toEqual(['p1:activo', 'p2:activo', 'p3:atrasado', 'p4:devuelto'])
  })

  test('activos: los que están dentro del plazo (incluido el que vence hoy)', () => {
    expect(ids('activos')).toEqual(['p1:activo', 'p2:activo'])
  })

  test('atrasados: los que no volvieron y ya vencieron', () => {
    expect(ids('atrasados')).toEqual(['p3:atrasado'])
  })

  test('mientras llegan los datos devuelve una lista vacía', () => {
    expect(seleccionarPrestamosFiltrados(conFiltros({}), undefined, AHORA_PRUEBAS)).toEqual([])
  })

  test('está memoizado con los mismos préstamos, el mismo reloj y el mismo filtro', () => {
    const estado = conFiltros({ estadoPrestamos: 'atrasados' })
    const primera = seleccionarPrestamosFiltrados(estado, prestamos, AHORA_PRUEBAS)

    expect(seleccionarPrestamosFiltrados({ filtros: { ...estado.filtros, busqueda: 'otra' } }, prestamos, AHORA_PRUEBAS)).toBe(primera)
  })
})
