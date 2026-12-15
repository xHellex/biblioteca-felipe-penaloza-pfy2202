import { esFechaIso } from '../dominio/fechas.js'
import { esIsbn13 } from '../dominio/isbn.js'
import { esEnteroNoNegativo, esEnteroPositivo, esTexto } from '../services/validacion.js'

/*
 * Validadores de las respuestas REST en el formato de Standard Schema (https://standardschema.dev),
 * el que RTK Query acepta en responseSchema: la propiedad '~standard' con version 1, vendor y
 * validate, que devuelve { value } si la forma es correcta o { issues } si no. Escritos a mano con
 * las validaciones de services/validacion.js, sin otra dependencia.
 */
function crearEsquema(descripcion, esValido) {
  return {
    '~standard': {
      version: 1,
      vendor: 'biblioteca',
      validate: (valor) => (esValido(valor)
        ? { value: valor }
        : { issues: [{ message: `La respuesta no tiene la forma de ${descripcion}.` }] }),
    },
  }
}

export const TIPOS_USUARIO = new Set(['estudiante', 'docente', 'comunidad'])
const LIBROS_POR_GENERO = 10

const esGenero = (genero) => esTexto(genero?.id) && esTexto(genero.nombre) && esEnteroNoNegativo(genero.totalLibros)
const esLibro = (libro) => esTexto(libro?.id) && esTexto(libro.generoId) && esTexto(libro.titulo) && esTexto(libro.autor) && esIsbn13(libro.isbn)
  && Number.isInteger(libro.anio) && esEnteroPositivo(libro.copiasTotales)
  && esEnteroNoNegativo(libro.copiasPrestadas) && esEnteroNoNegativo(libro.copiasDisponibles)
const esUsuario = (usuario) => esTexto(usuario?.id) && esTexto(usuario.nombre) && TIPOS_USUARIO.has(usuario.tipo)
  && esEnteroNoNegativo(usuario.prestamosSinDevolver) && esEnteroNoNegativo(usuario.prestamosAtrasados)
const esLista = (esElemento) => (valor) => Array.isArray(valor) && valor.every(esElemento)

export const esquemaGeneros = crearEsquema('una lista de géneros', esLista(esGenero))
export const esquemaLibrosDeGenero = crearEsquema('los libros de un género', (valor) => esEnteroNoNegativo(valor?.total)
  && esLista(esLibro)(valor.libros) && valor.libros.length <= LIBROS_POR_GENERO)
export const esquemaLibro = crearEsquema('un libro', esLibro)
export const esquemaUsuarios = crearEsquema('una lista de usuarios', esLista(esUsuario))
export const esquemaUsuario = crearEsquema('un usuario', esUsuario)
export const esquemaResumen = crearEsquema('el resumen de la biblioteca', (valor) => esFechaIso(valor?.fecha)
  && ['totalLibros', 'totalCopias', 'copiasPrestadas', 'prestamosAtrasados', 'totalUsuarios'].every((campo) => esEnteroNoNegativo(valor[campo])))
