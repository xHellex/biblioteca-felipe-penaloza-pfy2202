import { resumenCopias } from '../../dominio/copias.js'
import { esFechaIso, hoyEnChile } from '../../dominio/fechas.js'
import { esIsbn13 } from '../../dominio/isbn.js'
import { estadoPrestamo } from '../../dominio/prestamos.js'
import { AHORA_PRUEBAS } from '../node.js'
import { biblioteca } from './biblioteca.js'

const datos = biblioteca(AHORA_PRUEBAS)
const { generos, libros, usuarios, prestamos } = datos
const HOY = hoyEnChile(AHORA_PRUEBAS)

const sinRepetir = (lista) => new Set(lista).size === lista.length
const prestamosDe = (libroId) => prestamos.filter((prestamo) => prestamo.libroId === libroId)

describe('los datos de la biblioteca son válidos', () => {
  test('los ids de géneros, libros, usuarios y préstamos no se repiten', () => {
    for (const lista of [generos, libros, usuarios, prestamos]) expect(sinRepetir(lista.map((x) => x.id))).toBe(true)
  })

  test('todo ISBN es un ISBN-13 válido y no se repite', () => {
    expect(libros.filter((libro) => !esIsbn13(libro.isbn)).map((libro) => libro.titulo)).toEqual([])
    expect(sinRepetir(libros.map((libro) => libro.isbn))).toBe(true)
  })

  test('todo libro tiene título, autor, año y al menos una copia, y su género existe', () => {
    const idsGeneros = new Set(generos.map((genero) => genero.id))
    for (const libro of libros) {
      expect(libro).toEqual(expect.objectContaining({ titulo: expect.any(String), autor: expect.any(String), anio: expect.any(Number) }))
      expect(Number.isInteger(libro.copiasTotales) && libro.copiasTotales > 0).toBe(true)
      expect(idsGeneros.has(libro.generoId)).toBe(true)
    }
  })

  test('todo préstamo apunta a un libro y a un usuario que existen', () => {
    const idsLibros = new Set(libros.map((libro) => libro.id))
    const idsUsuarios = new Set(usuarios.map((usuario) => usuario.id))
    expect(prestamos.filter((p) => !idsLibros.has(p.libroId) || !idsUsuarios.has(p.usuarioId))).toEqual([])
  })

  test('las fechas son días válidos y coherentes: se presta antes de que venza y se devuelve después de prestar, nunca en el futuro', () => {
    for (const p of prestamos) {
      expect([p.fechaPrestamo, p.fechaDevolucionPrevista].every(esFechaIso)).toBe(true)
      expect(p.fechaDevuelto === null || esFechaIso(p.fechaDevuelto)).toBe(true)
      expect(p.fechaPrestamo < p.fechaDevolucionPrevista).toBe(true)
      expect(p.fechaPrestamo <= HOY).toBe(true)
      if (p.fechaDevuelto) expect(p.fechaPrestamo <= p.fechaDevuelto && p.fechaDevuelto <= HOY).toBe(true)
    }
  })

  test('ningún libro tiene más préstamos sin devolver que copias (las disponibles nunca son negativas)', () => {
    const excedidos = libros.filter((libro) => prestamosDe(libro.id).filter((p) => !p.fechaDevuelto).length > libro.copiasTotales)
    expect(excedidos.map((libro) => libro.titulo)).toEqual([])
  })
})

describe('los casos de demostración existen (con el reloj de las pruebas)', () => {
  const librosDe = (generoId) => libros.filter((libro) => libro.generoId === generoId)
  const estados = (usuarioId) => new Set(prestamos.filter((p) => p.usuarioId === usuarioId).map((p) => estadoPrestamo(p, AHORA_PRUEBAS)))

  test('un género con más de 10 libros (para el límite de 10) y otro sin libros', () => {
    expect(generos.some((genero) => librosDe(genero.id).length > 10)).toBe(true)
    expect(generos.some((genero) => librosDe(genero.id).length === 0)).toBe(true)
  })

  test('un libro con todas sus copias prestadas y otro sin préstamos', () => {
    const copias = libros.map((libro) => resumenCopias(libro.copiasTotales, prestamosDe(libro.id)))
    expect(copias.some((c) => c.copiasDisponibles === 0)).toBe(true)
    expect(copias.some((c) => c.copiasPrestadas === 0)).toBe(true)
  })

  test('un usuario con préstamos activos, atrasados y devueltos, y otro sin préstamos', () => {
    expect(usuarios.some((usuario) => ['activo', 'atrasado', 'devuelto'].every((e) => estados(usuario.id).has(e)))).toBe(true)
    expect(usuarios.some((usuario) => estados(usuario.id).size === 0)).toBe(true)
  })

  test('un préstamo que vence hoy (todavía activo) y uno devuelto con atraso', () => {
    expect(prestamos.some((p) => !p.fechaDevuelto && p.fechaDevolucionPrevista === HOY)).toBe(true)
    expect(prestamos.some((p) => p.fechaDevuelto && p.fechaDevuelto > p.fechaDevolucionPrevista)).toBe(true)
  })
})

describe('las fechas son relativas al reloj: el día en que se revise, los casos son los mismos', () => {
  test.each([
    ['hoy, con el reloj real del equipo', new Date()],
    ['el 1 de marzo de 2027', new Date('2027-03-01T12:00:00Z')],
    ['un 1 de enero, cuando el préstamo cruza el año', new Date('2031-01-01T15:00:00Z')],
  ])('%s: cada préstamo tiene el mismo estado que con el reloj de las pruebas', (_caso, otroReloj) => {
    const otros = biblioteca(otroReloj).prestamos
    expect(otros.map((p) => estadoPrestamo(p, otroReloj))).toEqual(prestamos.map((p) => estadoPrestamo(p, AHORA_PRUEBAS)))
  })

  test('las fechas cambian con el reloj: el préstamo que vence hoy, vence el día de ese reloj', () => {
    const otroReloj = new Date('2027-03-01T12:00:00Z')
    const indice = prestamos.findIndex((p) => !p.fechaDevuelto && p.fechaDevolucionPrevista === HOY)
    expect(biblioteca(otroReloj).prestamos[indice].fechaDevolucionPrevista).toBe('2027-03-01')
  })
})
