import { interpretarLibroConPrestatarios, interpretarUsuarioConPrestamos } from './interpretar.js'

const libroCorto = { __typename: 'Libro', id: 'tala', titulo: 'Tala', autor: 'Gabriela Mistral', isbn: '9789560000347' }
const prestamo = { __typename: 'Prestamo', id: 'p-01', estado: 'activo', fechaPrestamo: '2030-12-01', fechaDevolucionPrevista: '2030-12-15', fechaDevuelto: null, libro: libroCorto }
const devuelto = { ...prestamo, id: 'p-02', estado: 'devuelto', fechaDevuelto: '2030-12-05' }
const usuario = { __typename: 'Usuario', id: 'u-01', nombre: 'María José Fuentes', tipo: 'estudiante', prestamos: [prestamo, devuelto] }

const prestatario = { __typename: 'Prestamo', id: 'p-01', estado: 'atrasado', fechaPrestamo: '2030-11-01', fechaDevolucionPrevista: '2030-11-15', usuario: { __typename: 'Usuario', id: 'u-01', nombre: 'María José Fuentes', tipo: 'estudiante' } }
const libro = { __typename: 'Libro', id: 'tala', titulo: 'Tala', copiasTotales: 2, copiasPrestadas: 1, copiasDisponibles: 1, prestamosActivos: [prestatario] }

const rechaza = (interpretar, valor) => expect(() => interpretar(valor)).toThrow(expect.objectContaining({ name: 'ErrorApi', tipo: 'respuesta' }))

// Un caso por regla: si un caso rompiera dos reglas, quitar una de ellas no haría fallar la prueba
describe('interpretarUsuarioConPrestamos', () => {
  test('entrega el usuario si tiene la forma esperada (la misma respuesta)', () => {
    expect(interpretarUsuarioConPrestamos(usuario)).toBe(usuario)
  })

  test('un usuario sin préstamos es válido (estado vacío)', () => {
    expect(interpretarUsuarioConPrestamos({ ...usuario, prestamos: [] }).prestamos).toEqual([])
  })

  test('usuario: null significa que no existe → no-encontrado', () => {
    expect(() => interpretarUsuarioConPrestamos(null)).toThrow(expect.objectContaining({ tipo: 'no-encontrado' }))
  })

  test('sin el campo (undefined) es un error de forma, no un inexistente', () => {
    rechaza(interpretarUsuarioConPrestamos, undefined)
  })

  test.each([
    ['sin nombre', { nombre: '' }],
    ['un tipo desconocido', { tipo: 'invitado' }],
    ['préstamos que no son una lista', { prestamos: null }],
  ])('rechaza un usuario con %s', (_caso, cambio) => {
    rechaza(interpretarUsuarioConPrestamos, { ...usuario, ...cambio })
  })

  test.each([
    ['un estado desconocido', { estado: 'perdido' }],
    ['una fecha con hora', { fechaPrestamo: '2030-12-01T10:00:00Z' }],
    ['una fecha prevista inexistente', { fechaDevolucionPrevista: '2030-02-30' }],
    ['devuelto sin fecha de devolución', { estado: 'devuelto' }],
    ['una fecha de devolución sin estar devuelto', { fechaDevuelto: '2030-12-05' }],
    ['un libro con un ISBN inválido', { libro: { ...libroCorto, isbn: '9789560000340' } }],
    ['un libro sin autor', { libro: { ...libroCorto, autor: '' } }],
    ['sin libro', { libro: null }],
  ])('rechaza un préstamo con %s', (_caso, cambio) => {
    rechaza(interpretarUsuarioConPrestamos, { ...usuario, prestamos: [{ ...prestamo, ...cambio }] })
  })
})

describe('interpretarLibroConPrestatarios', () => {
  test('entrega el libro si tiene la forma esperada (la misma respuesta)', () => {
    expect(interpretarLibroConPrestatarios(libro)).toBe(libro)
  })

  test('un libro sin prestatarios es válido (estado vacío)', () => {
    const libre = { ...libro, copiasPrestadas: 0, copiasDisponibles: 2, prestamosActivos: [] }
    expect(interpretarLibroConPrestatarios(libre)).toBe(libre)
  })

  test('libro: null significa que no existe → no-encontrado', () => {
    expect(() => interpretarLibroConPrestatarios(null)).toThrow(expect.objectContaining({ tipo: 'no-encontrado' }))
  })

  test.each([
    ['sin título', { titulo: '' }],
    ['0 copias en total', { copiasTotales: 0 }],
    ['copias disponibles negativas', { copiasDisponibles: -1 }],
    ['copias prestadas distintas del número de prestatarios', { copiasPrestadas: 2, copiasDisponibles: 0 }],
    ['prestatarios que no son una lista', { prestamosActivos: undefined }],
  ])('rechaza un libro con %s', (_caso, cambio) => {
    rechaza(interpretarLibroConPrestatarios, { ...libro, ...cambio })
  })

  test.each([
    ['un préstamo devuelto entre los activos', { estado: 'devuelto' }],
    ['una fecha prevista inválida', { fechaDevolucionPrevista: '15-11-2030' }],
    ['un usuario sin nombre', { usuario: { ...prestatario.usuario, nombre: '' } }],
    ['un usuario de tipo desconocido', { usuario: { ...prestatario.usuario, tipo: 'otro' } }],
  ])('rechaza un prestatario con %s', (_caso, cambio) => {
    rechaza(interpretarLibroConPrestatarios, { ...libro, prestamosActivos: [{ ...prestatario, ...cambio }] })
  })
})
