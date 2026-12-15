import { print } from 'graphql'
import { resumenCopias } from '../../dominio/copias.js'
import { estadoPrestamo } from '../../dominio/prestamos.js'
import { PRESTAMOS_DE_USUARIO, PRESTATARIOS_DE_LIBRO } from '../../graphql/operaciones.js'
import { biblioteca } from '../datos/biblioteca.js'
import { AHORA_PRUEBAS } from '../node.js'

const OPERACIONES = { PrestamosDeUsuario: PRESTAMOS_DE_USUARIO, PrestatariosDeLibro: PRESTATARIOS_DE_LIBRO }

/** POST GraphQL igual al que hace Apollo: { operationName, query, variables }. */
async function consultar(operationName, variables, headers = {}) {
  const respuesta = await fetch('http://localhost/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ operationName, query: print(OPERACIONES[operationName]), variables }),
  })
  return respuesta.json()
}
const usuarioGraphql = async (id) => (await consultar('PrestamosDeUsuario', { id })).data.usuario
const libroGraphql = async (id) => (await consultar('PrestatariosDeLibro', { id })).data.libro
/** La otra API: la prueba cruzada compara con lo que entrega REST, no con los datos del mock. */
const rest = async (ruta) => (await fetch(`http://localhost/${ruta}`)).json()

const datos = biblioteca(AHORA_PRUEBAS)

describe('query PrestamosDeUsuario', () => {
  test('devuelve el usuario con sus préstamos (título, autor, ISBN y fechas), con __typename', async () => {
    const usuario = await usuarioGraphql('u-01')

    expect(usuario).toMatchObject({ __typename: 'Usuario', id: 'u-01', nombre: 'María José Fuentes', tipo: 'estudiante' })
    expect(usuario.prestamos).toHaveLength(4)
    for (const prestamo of usuario.prestamos) {
      expect(prestamo).toEqual({
        __typename: 'Prestamo',
        id: expect.any(String),
        estado: expect.stringMatching(/^(activo|atrasado|devuelto)$/),
        fechaPrestamo: expect.any(String),
        fechaDevolucionPrevista: expect.any(String),
        fechaDevuelto: prestamo.estado === 'devuelto' ? expect.any(String) : null,
        libro: { __typename: 'Libro', id: expect.any(String), titulo: expect.any(String), autor: expect.any(String), isbn: expect.any(String) },
      })
    }
  })

  test('los préstamos de cada usuario van del más reciente al más antiguo', async () => {
    for (const { id } of datos.usuarios) {
      const fechas = (await usuarioGraphql(id)).prestamos.map((prestamo) => prestamo.fechaPrestamo)
      expect(fechas).toEqual([...fechas].sort().reverse())
    }
  })

  test('el estado se calcula con estadoPrestamo y el reloj del mock (11-12-2030)', async () => {
    const estados = Object.fromEntries((await usuarioGraphql('u-01')).prestamos.map((p) => [p.libro.id, p.estado]))

    expect(estados).toEqual({ 'el-hobbit': 'activo', 'cien-anios-de-soledad': 'atrasado', rayuela: 'devuelto', dune: 'devuelto' })
    const venceHoy = datos.prestamos.find((p) => p.fechaDevolucionPrevista === '2030-12-11' && !p.fechaDevuelto)
    const delUsuario = await usuarioGraphql(venceHoy.usuarioId)
    expect(delUsuario.prestamos.find((p) => p.id === venceHoy.id).estado).toBe('activo')
  })

  test('un usuario sin préstamos trae una lista vacía', async () => {
    expect((await usuarioGraphql('u-12')).prestamos).toEqual([])
  })

  test('un usuario que no existe es null, con un 200 (GraphQL no responde 404)', async () => {
    expect(await consultar('PrestamosDeUsuario', { id: 'u-99' })).toEqual({ data: { usuario: null } })
  })
})

describe('query PrestatariosDeLibro', () => {
  test('devuelve las copias y quién tiene cada copia prestada, con __typename', async () => {
    const libro = await libroGraphql('cien-anios-de-soledad')

    expect(libro).toMatchObject({ __typename: 'Libro', id: 'cien-anios-de-soledad', titulo: 'Cien años de soledad', copiasTotales: 2, copiasPrestadas: 2, copiasDisponibles: 0 })
    expect(libro.prestamosActivos.map((p) => p.usuario.nombre).sort()).toEqual(['María José Fuentes', 'Tomás Rivera'])
    for (const prestamo of libro.prestamosActivos) {
      expect(prestamo).toMatchObject({ __typename: 'Prestamo', estado: expect.stringMatching(/^(activo|atrasado)$/), usuario: { __typename: 'Usuario' } })
    }
  })

  test('los prestatarios de cada libro van del que vence primero al último', async () => {
    for (const { id } of datos.libros) {
      const fechas = (await libroGraphql(id)).prestamosActivos.map((p) => p.fechaDevolucionPrevista)
      expect(fechas).toEqual([...fechas].sort())
    }
  })

  test('un libro sin préstamos tiene todas sus copias disponibles y ningún prestatario', async () => {
    const sinPrestamos = datos.libros.find((libro) => !datos.prestamos.some((p) => p.libroId === libro.id))

    expect(await libroGraphql(sinPrestamos.id)).toMatchObject({ copiasPrestadas: 0, copiasDisponibles: sinPrestamos.copiasTotales, prestamosActivos: [] })
  })

  test('un libro que no existe es null', async () => {
    expect(await consultar('PrestatariosDeLibro', { id: 'no-existe' })).toEqual({ data: { libro: null } })
  })
})

describe('prueba cruzada entre REST y GraphQL', () => {
  test('las copias de cada libro coinciden en las dos APIs y salen de resumenCopias', async () => {
    for (const { id, copiasTotales } of datos.libros) {
      const [deRest, deGraphql] = await Promise.all([rest(`api/libros/${id}`), libroGraphql(id)])
      const delLibro = datos.prestamos.filter((p) => p.libroId === id)
      const esperado = resumenCopias(copiasTotales, delLibro)

      expect({ copiasTotales: deGraphql.copiasTotales, copiasPrestadas: deGraphql.copiasPrestadas, copiasDisponibles: deGraphql.copiasDisponibles }).toEqual(esperado)
      expect({ copiasTotales: deRest.copiasTotales, copiasPrestadas: deRest.copiasPrestadas, copiasDisponibles: deRest.copiasDisponibles }).toEqual(esperado)
    }
  })

  test('cada prestatario de GraphQL está entre los préstamos sin devolver de ese libro, con el estado de estadoPrestamo', async () => {
    for (const { id } of datos.libros) {
      const sinDevolver = datos.prestamos.filter((p) => p.libroId === id && !p.fechaDevuelto)
      const { prestamosActivos, copiasPrestadas } = await libroGraphql(id)

      expect(prestamosActivos.map((p) => p.id).sort()).toEqual(sinDevolver.map((p) => p.id).sort())
      expect(prestamosActivos).toHaveLength(copiasPrestadas)
      for (const prestamo of prestamosActivos) {
        const original = sinDevolver.find((p) => p.id === prestamo.id)
        expect(prestamo.usuario.id).toBe(original.usuarioId)
        // Las fechas salen del reloj del mock (11-12-2030), las mismas de los datos
        expect([prestamo.fechaPrestamo, prestamo.fechaDevolucionPrevista]).toEqual([original.fechaPrestamo, original.fechaDevolucionPrevista])
        expect(prestamo.estado).toBe(estadoPrestamo(original, AHORA_PRUEBAS))
      }
    }
  })

  test('los préstamos sin devolver y atrasados de cada usuario coinciden con los contadores de REST', async () => {
    for (const { id, prestamosSinDevolver, prestamosAtrasados } of await rest('api/usuarios')) {
      const { prestamos } = await usuarioGraphql(id)

      expect(prestamos.filter((p) => p.estado !== 'devuelto')).toHaveLength(prestamosSinDevolver)
      expect(prestamos.filter((p) => p.estado === 'atrasado')).toHaveLength(prestamosAtrasados)
    }
  })
})

/** Todos los objetos con __typename de una respuesta, a cualquier profundidad. */
function objetosNormalizables(valor, encontrados = []) {
  if (Array.isArray(valor)) valor.forEach((elemento) => objetosNormalizables(elemento, encontrados))
  else if (valor && typeof valor === 'object') {
    if ('__typename' in valor) encontrados.push(valor)
    Object.values(valor).forEach((campo) => objetosNormalizables(campo, encontrados))
  }
  return encontrados
}

describe('los datos que normaliza Apollo (__typename + id)', () => {
  test('en todas las respuestas, cada objeto tiene __typename e id, y el mismo Tipo:id trae siempre los mismos valores', async () => {
    const respuestas = await Promise.all([
      ...datos.usuarios.map(({ id }) => usuarioGraphql(id)),
      ...datos.libros.map(({ id }) => libroGraphql(id)),
    ])
    const porClave = new Map()

    for (const objeto of objetosNormalizables(respuestas)) {
      expect(objeto.id).toEqual(expect.any(String))
      const clave = `${objeto.__typename}:${objeto.id}`
      const escalares = Object.fromEntries(Object.entries(objeto).filter(([, valor]) => valor === null || typeof valor !== 'object'))
      // Dos objetos con la misma clave son el mismo registro en la caché: no pueden contradecirse
      for (const [campo, valor] of Object.entries(escalares)) {
        if (porClave.get(clave)?.has(campo)) expect([clave, campo, valor]).toEqual([clave, campo, porClave.get(clave).get(campo)])
      }
      porClave.set(clave, new Map([...(porClave.get(clave) ?? []), ...Object.entries(escalares)]))
    }

    const tipos = new Set([...porClave.keys()].map((clave) => clave.split(':')[0]))
    expect(tipos).toEqual(new Set(['Usuario', 'Libro', 'Prestamo']))
    expect([...porClave.keys()].filter((clave) => clave.startsWith('Prestamo:'))).toHaveLength(datos.prestamos.length)
  })

  test('los datos tienen id únicos dentro de cada tipo', () => {
    for (const lista of [datos.usuarios, datos.libros, datos.prestamos, datos.generos]) {
      expect(new Set(lista.map((elemento) => elemento.id)).size).toBe(lista.length)
    }
  })
})

describe('modo demostración en GraphQL', () => {
  test.each(Object.keys(OPERACIONES))('%s: con el encabezado x-simular: graphql responde errors, sin data', async (operacion) => {
    const variables = operacion === 'PrestamosDeUsuario' ? { id: 'u-01' } : { id: 'tala' }

    const respuesta = await consultar(operacion, variables, { 'x-simular': 'graphql' })

    expect(respuesta).toEqual({ errors: [{ message: expect.stringMatching(/no está disponible/), extensions: { code: 'SERVICIO_NO_DISPONIBLE' } }] })
  })
})
