import { delay, graphql, HttpResponse } from 'msw'
import { resumenCopias } from '../../dominio/copias.js'
import { estadoPrestamo } from '../../dominio/prestamos.js'
import { biblioteca } from '../datos/biblioteca.js'
import { DEMORA } from '../demora.js'

// Acepta /graphql en cualquier origen y ruta base (desarrollo, GitHub Pages y Node en las pruebas)
const api = graphql.link(/\/graphql$/)

const ERROR_SIMULADO = {
  errors: [{ message: 'La información de los préstamos no está disponible en este momento.', extensions: { code: 'SERVICIO_NO_DISPONIBLE' } }],
}

// __typename e id en cada objeto: Apollo normaliza su caché por __typename + id
const libroCorto = ({ id, titulo, autor, isbn }) => ({ __typename: 'Libro', id, titulo, autor, isbn })
const usuarioCorto = ({ id, nombre, tipo }) => ({ __typename: 'Usuario', id, nombre, tipo })
const prestamoConEstado = (prestamo, ahora) => ({
  __typename: 'Prestamo',
  id: prestamo.id,
  estado: estadoPrestamo(prestamo, ahora),
  fechaPrestamo: prestamo.fechaPrestamo,
  fechaDevolucionPrevista: prestamo.fechaDevolucionPrevista,
  fechaDevuelto: prestamo.fechaDevuelto,
})

/** RF1: el usuario con sus préstamos, del más reciente al más antiguo. null si no existe. */
function usuarioConPrestamos(id, { usuarios, libros, prestamos }, ahora) {
  const usuario = usuarios.find((u) => u.id === id)
  if (!usuario) return null
  const suyos = prestamos.filter((p) => p.usuarioId === id).sort((a, b) => b.fechaPrestamo.localeCompare(a.fechaPrestamo))
  return {
    ...usuarioCorto(usuario),
    prestamos: suyos.map((p) => ({ ...prestamoConEstado(p, ahora), libro: libroCorto(libros.find((l) => l.id === p.libroId)) })),
  }
}

/** RF2: el libro con sus copias (resumenCopias) y quién tiene las prestadas, del que vence primero. null si no existe. */
function libroConPrestatarios(id, { usuarios, libros, prestamos }, ahora) {
  const libro = libros.find((l) => l.id === id)
  if (!libro) return null
  const delLibro = prestamos.filter((p) => p.libroId === id)
  const sinDevolver = delLibro.filter((p) => !p.fechaDevuelto)
    .sort((a, b) => a.fechaDevolucionPrevista.localeCompare(b.fechaDevolucionPrevista))
  return {
    __typename: 'Libro',
    id,
    titulo: libro.titulo,
    ...resumenCopias(libro.copiasTotales, delLibro),
    prestamosActivos: sinDevolver.map((p) => ({ ...prestamoConEstado(p, ahora), usuario: usuarioCorto(usuarios.find((u) => u.id === p.usuarioId)) })),
  }
}

/**
 * Handlers GraphQL. reloj: la hora "de ahora" para las fechas y los estados de los préstamos
 * (la real en el navegador; el 11-12-2030 en Jest).
 */
export function crearHandlersGraphql({ reloj }) {
  const responder = (atender) => async ({ variables, request }) => {
    await delay(DEMORA)
    // Modo demostración: la app envía el encabezado x-simular cuando la página tiene ?simular=graphql
    if (request.headers.get('x-simular') === 'graphql') return HttpResponse.json(ERROR_SIMULADO)
    const ahora = reloj()
    return HttpResponse.json({ data: atender(variables, biblioteca(ahora), ahora) })
  }

  return [
    api.query('PrestamosDeUsuario', responder(({ id }, datos, ahora) => ({ usuario: usuarioConPrestamos(id, datos, ahora) }))),
    api.query('PrestatariosDeLibro', responder(({ id }, datos, ahora) => ({ libro: libroConPrestatarios(id, datos, ahora) }))),
  ]
}
