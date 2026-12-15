import { esFechaIso } from '../dominio/fechas.js'
import { esIsbn13 } from '../dominio/isbn.js'
import { ErrorApi } from '../services/mensajes.js'
import { esEnteroNoNegativo, esEnteroPositivo, esTexto } from '../services/validacion.js'
import { TIPOS_USUARIO } from '../store/esquemas.js'

/*
 * Validan los datos de GraphQL antes de entregarlos a la interfaz, con las mismas reglas que REST.
 * null significa que no existe: GraphQL responde 200 igual, sin un status 404.
 */

const ESTADOS = new Set(['activo', 'atrasado', 'devuelto'])

const esUsuarioCorto = (u) => esTexto(u?.id) && esTexto(u.nombre) && TIPOS_USUARIO.has(u.tipo)
const esLibroCorto = (l) => esTexto(l?.id) && esTexto(l.titulo) && esTexto(l.autor) && esIsbn13(l.isbn)
const esPrestamoBase = (p) => esTexto(p?.id) && ESTADOS.has(p.estado) && esFechaIso(p.fechaPrestamo) && esFechaIso(p.fechaDevolucionPrevista)
// Devuelto si y solo si tiene fecha de devolución
const esPrestamoDeUsuario = (p) => esPrestamoBase(p) && esLibroCorto(p.libro)
  && (p.estado === 'devuelto' ? esFechaIso(p.fechaDevuelto) : p.fechaDevuelto === null)
const esPrestatario = (p) => esPrestamoBase(p) && p.estado !== 'devuelto' && esUsuarioCorto(p.usuario)

function interpretar(valor, esValido) {
  if (valor === null) throw new ErrorApi('no-encontrado')
  if (!esValido(valor)) throw new ErrorApi('respuesta')
  return valor
}

/** RF1: el usuario con sus préstamos. */
export const interpretarUsuarioConPrestamos = (usuario) => interpretar(usuario, (u) => esUsuarioCorto(u)
  && Array.isArray(u.prestamos) && u.prestamos.every(esPrestamoDeUsuario))

/** RF2: el libro con sus copias y prestatarios; las copias prestadas son tantas como los prestatarios. */
export const interpretarLibroConPrestatarios = (libro) => interpretar(libro, (l) => esTexto(l?.id) && esTexto(l.titulo)
  && esEnteroPositivo(l.copiasTotales) && esEnteroNoNegativo(l.copiasDisponibles)
  && Array.isArray(l.prestamosActivos) && l.prestamosActivos.every(esPrestatario)
  && l.copiasPrestadas === l.prestamosActivos.length)
