import { biblioteca } from '../mocks/datos/biblioteca.js'
import { AHORA_PRUEBAS } from '../mocks/node.js'
import {
  esquemaGeneros, esquemaLibro, esquemaLibrosDeGenero, esquemaResumen, esquemaUsuario, esquemaUsuarios,
} from './esquemas.js'

const genero = { id: 'fantasia', nombre: 'Fantasía', totalLibros: 13 }
const libro = { id: 'el-hobbit', generoId: 'fantasia', titulo: 'El hobbit', autor: 'J. R. R. Tolkien', isbn: '9789560000019', anio: 1937, copiasTotales: 3, copiasPrestadas: 2, copiasDisponibles: 1 }
const usuario = { id: 'u-01', nombre: 'María José Fuentes', tipo: 'estudiante', prestamosSinDevolver: 2, prestamosAtrasados: 1 }
const resumen = { fecha: '2030-12-11', totalLibros: 40, totalCopias: 81, copiasPrestadas: 24, prestamosAtrasados: 7, totalUsuarios: 12 }

const ESQUEMAS = { esquemaGeneros, esquemaLibrosDeGenero, esquemaLibro, esquemaUsuarios, esquemaUsuario, esquemaResumen }
const validar = (esquema, valor) => esquema['~standard'].validate(valor)
const esFalla = (resultado) => {
  expect(resultado).not.toHaveProperty('value')
  expect(resultado.issues).toEqual([{ message: expect.any(String) }])
}

describe('los validadores siguen el formato de Standard Schema', () => {
  test.each(Object.entries(ESQUEMAS))('%s: "~standard" con version 1, vendor y validate', (_, esquema) => {
    expect(Object.keys(esquema)).toEqual(['~standard'])
    expect(esquema['~standard']).toEqual({ version: 1, vendor: 'biblioteca', validate: expect.any(Function) })
  })

  test('una respuesta válida vuelve como { value }, la misma, sin issues', () => {
    const lista = [genero]
    const resultado = validar(esquemaGeneros, lista)

    expect(resultado).toEqual({ value: lista })
    expect(resultado.value).toBe(lista)
    expect(resultado).not.toHaveProperty('issues')
  })

  test('una inválida vuelve como { issues } con un mensaje, sin value', () => {
    esFalla(validar(esquemaGeneros, { datos: 'inesperado' }))
  })
})

describe('qué forma acepta cada uno', () => {
  test('géneros: una lista de { id, nombre, totalLibros }', () => {
    expect(validar(esquemaGeneros, [])).toEqual({ value: [] })
    for (const malo of [null, {}, [{ ...genero, id: '' }], [{ ...genero, nombre: 3 }], [{ ...genero, totalLibros: -1 }], [{ ...genero, totalLibros: 1.5 }]]) {
      esFalla(validar(esquemaGeneros, malo))
    }
  })

  test('libros de un género: { total, libros }, con 10 libros como máximo', () => {
    expect(validar(esquemaLibrosDeGenero, { total: 0, libros: [] }).value).toEqual({ total: 0, libros: [] })
    const once = Array.from({ length: 11 }, (_, i) => ({ ...libro, id: `libro-${i}` }))
    for (const malo of [[libro], { total: 1 }, { total: -1, libros: [] }, { total: 1, libros: [{}] }, { total: 11, libros: once }]) {
      esFalla(validar(esquemaLibrosDeGenero, malo))
    }
  })

  test('un libro: textos (incluido su género), un ISBN-13 válido y copias enteras (al menos una en total)', () => {
    expect(validar(esquemaLibro, libro).value).toBe(libro)
    for (const cambio of [{ generoId: '' }, { generoId: undefined }, { generoId: 3 }, { titulo: '' }, { autor: undefined }, { isbn: '9789560000010' }, { isbn: '956000001' }, { anio: '1937' }, { copiasTotales: 0 }, { copiasPrestadas: -1 }, { copiasDisponibles: '1' }]) {
      esFalla(validar(esquemaLibro, { ...libro, ...cambio }))
    }
  })

  test('usuarios: el tipo es estudiante, docente o comunidad, y los contadores enteros', () => {
    expect(validar(esquemaUsuarios, [usuario]).value).toEqual([usuario])
    expect(validar(esquemaUsuario, usuario).value).toBe(usuario)
    for (const cambio of [{ id: 7 }, { nombre: '' }, { tipo: 'invitado' }, { prestamosSinDevolver: -2 }, { prestamosAtrasados: null }]) {
      esFalla(validar(esquemaUsuario, { ...usuario, ...cambio }))
      esFalla(validar(esquemaUsuarios, [{ ...usuario, ...cambio }]))
    }
    esFalla(validar(esquemaUsuarios, usuario))
  })

  test('resumen: la fecha como día sin hora y los totales enteros', () => {
    expect(validar(esquemaResumen, resumen).value).toBe(resumen)
    for (const cambio of [{ fecha: '2030-12-11T00:00:00Z' }, { fecha: '2030-02-30' }, { totalLibros: '40' }, { prestamosAtrasados: -1 }]) {
      esFalla(validar(esquemaResumen, { ...resumen, ...cambio }))
    }
  })
})

describe('las respuestas reales de la API simulada pasan su validación', () => {
  const pedir = async (ruta) => (await fetch(`http://localhost/${ruta}`)).json()
  const { generos, libros, usuarios } = biblioteca(AHORA_PRUEBAS)

  test('géneros, usuarios y resumen', async () => {
    expect(validar(esquemaGeneros, await pedir('api/generos'))).toHaveProperty('value')
    expect(validar(esquemaUsuarios, await pedir('api/usuarios'))).toHaveProperty('value')
    expect(validar(esquemaResumen, await pedir('api/resumen'))).toHaveProperty('value')
  })

  test('los libros de cada género y el detalle de cada libro y de cada usuario', async () => {
    for (const { id } of generos) expect(validar(esquemaLibrosDeGenero, await pedir(`api/libros?genero=${id}&limite=10`))).toHaveProperty('value')
    for (const { id } of libros) expect(validar(esquemaLibro, await pedir(`api/libros/${id}`))).toHaveProperty('value')
    for (const { id } of usuarios) expect(validar(esquemaUsuario, await pedir(`api/usuarios/${id}`))).toHaveProperty('value')
  })
})
