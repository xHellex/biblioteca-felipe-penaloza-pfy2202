import { delay, http, HttpResponse } from 'msw'
import { MODO } from '../../config/entorno.js'
import { resumenCopias } from '../../dominio/copias.js'
import { hoyEnChile } from '../../dominio/fechas.js'
import { estadoPrestamo } from '../../dominio/prestamos.js'
import { biblioteca } from '../datos/biblioteca.js'

// Demora realista en el navegador, para que se vean los estados de carga; en las pruebas no se espera
export const DEMORA = MODO === 'test' ? 0 : 400

/** El "servidor" entrega como máximo 10 libros por género, aunque se pidan más. */
export const LIMITE_LIBROS = 10

/**
 * Modo demostración: ?simular=servidor | red | forma provoca cada falla desde la interfaz.
 * Devuelve la respuesta del escenario, o null si la petición es normal.
 */
function escenarioSimulado(url) {
  const escenario = url.searchParams.get('simular')
  if (escenario === 'servidor') {
    return HttpResponse.json({ mensaje: 'El servicio de la biblioteca no está disponible en este momento.' }, { status: 500 })
  }
  if (escenario === 'red') return HttpResponse.error()
  if (escenario === 'forma') return HttpResponse.json({ datos: 'inesperado' })
  return null
}

const noEncontrado = (mensaje) => HttpResponse.json({ mensaje }, { status: 404 })
const porNombre = (campo) => (a, b) => a[campo].localeCompare(b[campo], 'es')

/** El límite pedido en la URL, entre 1 y 10; si falta o no es un número válido, 10. */
function limiteDe(url) {
  const pedido = Number.parseInt(url.searchParams.get('limite'), 10)
  return pedido > 0 ? Math.min(pedido, LIMITE_LIBROS) : LIMITE_LIBROS
}

/**
 * Un libro como lo entrega REST: sus datos, su género y sus copias, sin los préstamos ni los usuarios
 * (son de GraphQL). Igual en la lista y en el detalle: la tarjeta del catálogo pasa este mismo objeto
 * a la página del libro (location.state), que con él arma "Volver al catálogo" también tras recargar.
 */
function libroConCopias({ id, generoId, titulo, autor, isbn, anio, copiasTotales }, prestamos) {
  const suyos = prestamos.filter((prestamo) => prestamo.libroId === id)
  return { id, generoId, titulo, autor, isbn, anio, ...resumenCopias(copiasTotales, suyos) }
}

/** Un usuario como lo entrega REST: cuántos libros tiene sin devolver y cuántos están atrasados. */
function usuarioConPrestamos({ id, nombre, tipo }, prestamos, ahora) {
  const sinDevolver = prestamos.filter((prestamo) => prestamo.usuarioId === id && !prestamo.fechaDevuelto)
  const prestamosAtrasados = sinDevolver.filter((prestamo) => estadoPrestamo(prestamo, ahora) === 'atrasado').length
  return { id, nombre, tipo, prestamosSinDevolver: sinDevolver.length, prestamosAtrasados }
}

/**
 * Handlers REST. reloj: la hora "de ahora" para calcular las fechas de los préstamos y los atrasos
 * (la real en el navegador; el 11-12-2030 en Jest).
 * Las rutas terminan en /api/… y aceptan cualquier origen y ruta base (desarrollo, GitHub Pages y Node en las pruebas).
 */
export function crearHandlersRest({ reloj }) {
  /** Cada handler espera la demora, atiende el modo demostración y responde con los datos de hoy. */
  const responder = (atender) => async ({ request, params }) => {
    await delay(DEMORA)
    const url = new URL(request.url)
    const ahora = reloj()
    return escenarioSimulado(url) ?? atender({ url, params, ahora, datos: biblioteca(ahora) })
  }

  return [
    http.get('*/api/generos', responder(({ datos }) => HttpResponse.json(datos.generos.map((genero) => ({
      ...genero,
      totalLibros: datos.libros.filter((libro) => libro.generoId === genero.id).length,
    }))))),

    http.get('*/api/libros', responder(({ url, datos }) => {
      const generoId = url.searchParams.get('genero')
      if (!generoId) return HttpResponse.json({ mensaje: 'Falta indicar el género.' }, { status: 400 })
      if (!datos.generos.some((genero) => genero.id === generoId)) return noEncontrado('Ese género no existe en la biblioteca.')

      const delGenero = datos.libros.filter((libro) => libro.generoId === generoId).sort(porNombre('titulo'))
      return HttpResponse.json({
        total: delGenero.length,
        libros: delGenero.slice(0, limiteDe(url)).map((libro) => libroConCopias(libro, datos.prestamos)),
      })
    })),

    http.get('*/api/libros/:id', responder(({ params, datos }) => {
      const libro = datos.libros.find((l) => l.id === params.id)
      return libro ? HttpResponse.json(libroConCopias(libro, datos.prestamos)) : noEncontrado('Ese libro no existe en la biblioteca.')
    })),

    http.get('*/api/usuarios', responder(({ datos, ahora }) => HttpResponse.json(
      [...datos.usuarios].sort(porNombre('nombre')).map((usuario) => usuarioConPrestamos(usuario, datos.prestamos, ahora)),
    ))),

    http.get('*/api/usuarios/:id', responder(({ params, datos, ahora }) => {
      const usuario = datos.usuarios.find((u) => u.id === params.id)
      return usuario ? HttpResponse.json(usuarioConPrestamos(usuario, datos.prestamos, ahora)) : noEncontrado('Esa persona no está registrada en la biblioteca.')
    })),

    http.get('*/api/resumen', responder(({ datos, ahora }) => {
      const sinDevolver = datos.prestamos.filter((prestamo) => !prestamo.fechaDevuelto)
      return HttpResponse.json({
        fecha: hoyEnChile(ahora),
        totalLibros: datos.libros.length,
        totalCopias: datos.libros.reduce((suma, libro) => suma + libro.copiasTotales, 0),
        copiasPrestadas: sinDevolver.length,
        prestamosAtrasados: sinDevolver.filter((prestamo) => estadoPrestamo(prestamo, ahora) === 'atrasado').length,
        totalUsuarios: datos.usuarios.length,
      })
    })),
  ]
}
