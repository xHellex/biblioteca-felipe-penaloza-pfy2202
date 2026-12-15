import { DEMORA } from './rest.js'
import { resumenCopias } from '../../dominio/copias.js'
import { estadoPrestamo } from '../../dominio/prestamos.js'
import { biblioteca } from '../datos/biblioteca.js'
import { AHORA_PRUEBAS, servidor } from '../node.js'

const pedir = async (ruta) => {
  const respuesta = await fetch(`http://localhost/${ruta}`)
  return { status: respuesta.status, cuerpo: await respuesta.json() }
}
const datos = biblioteca(AHORA_PRUEBAS)

describe('GET /api/generos', () => {
  test('cada género con su total de libros, incluido el que no tiene ninguno', async () => {
    const { status, cuerpo } = await pedir('api/generos')

    expect(status).toBe(200)
    expect(cuerpo).toContainEqual({ id: 'fantasia', nombre: 'Fantasía', totalLibros: 13 })
    expect(cuerpo).toContainEqual({ id: 'teatro', nombre: 'Teatro', totalLibros: 0 })
    expect(cuerpo.reduce((suma, genero) => suma + genero.totalLibros, 0)).toBe(datos.libros.length)
  })
})

describe('GET /api/libros?genero=…&limite=…: el límite lo aplica el servidor, a partir de request.url', () => {
  test('con limite=10 entrega 10 libros y el total del género (13 en Fantasía), en orden alfabético', async () => {
    const { status, cuerpo } = await pedir('api/libros?genero=fantasia&limite=10')

    expect(status).toBe(200)
    expect(cuerpo.total).toBe(13)
    expect(cuerpo.libros).toHaveLength(10)
    const titulos = cuerpo.libros.map((libro) => libro.titulo)
    expect(titulos).toEqual([...titulos].sort((a, b) => a.localeCompare(b, 'es')))
  })

  test.each([
    ['sin limite', 'api/libros?genero=fantasia', 10],
    ['con un limite mayor que 10', 'api/libros?genero=fantasia&limite=50', 10],
    ['con un limite menor', 'api/libros?genero=fantasia&limite=3', 3],
    ['con un limite que no es un número', 'api/libros?genero=fantasia&limite=muchos', 10],
    ['con limite=0', 'api/libros?genero=fantasia&limite=0', 10],
  ])('%s → %i libros (nunca más de 10)', async (_caso, ruta, cantidad) => {
    const { cuerpo } = await pedir(ruta)

    expect(cuerpo.libros).toHaveLength(cantidad)
    expect(cuerpo.total).toBe(13)
  })

  test('el handler lee el límite y el género de la URL que recibe', async () => {
    const urls = []
    servidor.events.on('request:start', ({ request }) => urls.push(new URL(request.url)))

    await pedir('api/libros?genero=poesia&limite=4')

    expect(urls.map((url) => Object.fromEntries(url.searchParams))).toEqual([{ genero: 'poesia', limite: '4' }])
  })

  test('cada libro trae sus datos, su género y sus copias, calculadas con resumenCopias; nunca los préstamos ni los usuarios (son de GraphQL)', async () => {
    const { cuerpo } = await pedir('api/libros?genero=novela&limite=10')

    for (const libro of cuerpo.libros) {
      expect(Object.keys(libro).sort()).toEqual(['anio', 'autor', 'copiasDisponibles', 'copiasPrestadas', 'copiasTotales', 'generoId', 'id', 'isbn', 'titulo'])
      const original = datos.libros.find((l) => l.id === libro.id)
      expect(libro).toMatchObject(resumenCopias(original.copiasTotales, datos.prestamos.filter((p) => p.libroId === libro.id)))
    }
  })

  test('el libro agotado muestra 0 copias disponibles', async () => {
    const { cuerpo } = await pedir('api/libros?genero=novela&limite=10')

    expect(cuerpo.libros.find((libro) => libro.id === 'cien-anios-de-soledad')).toMatchObject({ copiasTotales: 2, copiasPrestadas: 2, copiasDisponibles: 0 })
  })

  test('un género sin libros → total 0 y lista vacía', async () => {
    expect((await pedir('api/libros?genero=teatro')).cuerpo).toEqual({ total: 0, libros: [] })
  })

  test('un género que no existe → 404 con mensaje; sin género → 400', async () => {
    expect(await pedir('api/libros?genero=cocina')).toEqual({ status: 404, cuerpo: { mensaje: expect.any(String) } })
    expect(await pedir('api/libros')).toEqual({ status: 400, cuerpo: { mensaje: expect.any(String) } })
  })
})

describe('GET /api/usuarios', () => {
  test('cada usuario con sus préstamos sin devolver y atrasados (según el reloj), en orden alfabético', async () => {
    const { status, cuerpo } = await pedir('api/usuarios')

    expect(status).toBe(200)
    expect(cuerpo).toHaveLength(datos.usuarios.length)
    for (const usuario of cuerpo) {
      expect(Object.keys(usuario).sort()).toEqual(['id', 'nombre', 'prestamosAtrasados', 'prestamosSinDevolver', 'tipo'])
      const suyos = datos.prestamos.filter((p) => p.usuarioId === usuario.id && !p.fechaDevuelto)
      expect(usuario.prestamosSinDevolver).toBe(suyos.length)
      expect(usuario.prestamosAtrasados).toBe(suyos.filter((p) => estadoPrestamo(p, AHORA_PRUEBAS) === 'atrasado').length)
    }
    const nombres = cuerpo.map((usuario) => usuario.nombre)
    expect(nombres).toEqual([...nombres].sort((a, b) => a.localeCompare(b, 'es')))
  })
})

describe('el detalle de un libro o de un usuario (para el encabezado con un enlace directo)', () => {
  test('GET /api/libros/:id trae los mismos campos que en la lista', async () => {
    const { cuerpo: lista } = await pedir('api/libros?genero=novela')
    const { status, cuerpo } = await pedir('api/libros/cien-anios-de-soledad')

    expect(status).toBe(200)
    expect(cuerpo).toEqual(lista.libros.find((libro) => libro.id === 'cien-anios-de-soledad'))
  })

  test('GET /api/libros/:id trae el género del libro, y todo generoId del mock existe en /api/generos', async () => {
    const { cuerpo: generos } = await pedir('api/generos')
    const idsGeneros = new Set(generos.map((genero) => genero.id))

    for (const original of datos.libros) {
      const { cuerpo } = await pedir(`api/libros/${original.id}`)
      expect(cuerpo.generoId).toBe(original.generoId)
      expect(idsGeneros.has(cuerpo.generoId)).toBe(true)
    }
  })

  test('GET /api/usuarios/:id trae los mismos campos que en la lista', async () => {
    const { cuerpo: lista } = await pedir('api/usuarios')
    const { status, cuerpo } = await pedir(`api/usuarios/${lista[0].id}`)

    expect(status).toBe(200)
    expect(cuerpo).toEqual(lista[0])
  })

  test.each(['api/libros/no-existe', 'api/usuarios/no-existe'])('%s → 404 con mensaje', async (ruta) => {
    expect(await pedir(ruta)).toEqual({ status: 404, cuerpo: { mensaje: expect.any(String) } })
  })
})

describe('GET /api/resumen (el inicio)', () => {
  test('la fecha de hoy en Chile según el reloj, y los totales de la biblioteca', async () => {
    const { cuerpo } = await pedir('api/resumen')

    const sinDevolver = datos.prestamos.filter((p) => !p.fechaDevuelto)
    expect(cuerpo).toEqual({
      fecha: '2030-12-11',
      totalLibros: datos.libros.length,
      totalCopias: datos.libros.reduce((suma, libro) => suma + libro.copiasTotales, 0),
      copiasPrestadas: sinDevolver.length,
      prestamosAtrasados: sinDevolver.filter((p) => estadoPrestamo(p, AHORA_PRUEBAS) === 'atrasado').length,
      totalUsuarios: datos.usuarios.length,
    })
  })

  test('es coherente con las demás rutas: copias = prestadas + disponibles, los mismos atrasos y las mismas personas', async () => {
    const { cuerpo: resumen } = await pedir('api/resumen')
    const libros = await Promise.all(datos.libros.map(async ({ id }) => (await pedir(`api/libros/${id}`)).cuerpo))
    const { cuerpo: usuarios } = await pedir('api/usuarios')
    const { cuerpo: generos } = await pedir('api/generos')
    const sumar = (lista, campo) => lista.reduce((suma, elemento) => suma + elemento[campo], 0)

    expect(resumen.totalCopias).toBe(sumar(libros, 'copiasPrestadas') + sumar(libros, 'copiasDisponibles'))
    expect(resumen.copiasPrestadas).toBe(sumar(libros, 'copiasPrestadas'))
    expect(resumen.totalLibros).toBe(sumar(generos, 'totalLibros'))
    // Los atrasos con el mismo reloj: los de estadoPrestamo y los que suma cada persona en /api/usuarios
    const atrasados = datos.prestamos.filter((prestamo) => estadoPrestamo(prestamo, AHORA_PRUEBAS) === 'atrasado')
    expect(resumen.prestamosAtrasados).toBe(atrasados.length)
    expect(resumen.prestamosAtrasados).toBe(sumar(usuarios, 'prestamosAtrasados'))
    expect(resumen.copiasPrestadas).toBe(sumar(usuarios, 'prestamosSinDevolver'))
    expect(resumen.totalUsuarios).toBe(usuarios.length)
    expect(resumen.prestamosAtrasados).toBeGreaterThan(0)
  })
})

describe('modo demostración en todas las rutas REST', () => {
  const rutas = ['api/generos', 'api/libros?genero=fantasia', 'api/usuarios', 'api/libros/cien-anios-de-soledad', 'api/resumen']
  const conSimular = (ruta, escenario) => `${ruta}${ruta.includes('?') ? '&' : '?'}simular=${escenario}`

  test.each(rutas)('%s: ?simular=servidor → 500 con mensaje', async (ruta) => {
    expect(await pedir(conSimular(ruta, 'servidor'))).toEqual({ status: 500, cuerpo: { mensaje: expect.any(String) } })
  })

  test.each(rutas)('%s: ?simular=forma → 200 con una forma inesperada', async (ruta) => {
    expect(await pedir(conSimular(ruta, 'forma'))).toEqual({ status: 200, cuerpo: { datos: 'inesperado' } })
  })

  test.each(rutas)('%s: ?simular=red → la petición falla', async (ruta) => {
    await expect(fetch(`http://localhost/${conSimular(ruta, 'red')}`)).rejects.toThrow()
  })
})

describe('demora del mock', () => {
  test('responde sin demora en las pruebas y con demora en el navegador (se ven los estados de carga)', async () => {
    expect(DEMORA).toBe(0)

    await jest.isolateModulesAsync(async () => {
      jest.doMock('../../config/entorno.js', () => ({ MODO: 'development' }))
      const enNavegador = await import('./rest.js')
      expect(enNavegador.DEMORA).toBeGreaterThan(0)
    })
  })
})
