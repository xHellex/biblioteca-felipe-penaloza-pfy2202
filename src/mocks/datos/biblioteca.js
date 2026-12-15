/*
 * Datos de la biblioteca "Lecturas para Todos" para la API simulada (REST y GraphQL).
 * Las fechas de los préstamos NO son fijas: se guardan como días respecto de hoy (prestado: -20 es
 * "hace 20 días") y biblioteca(ahora) las convierte con el reloj que recibe. Así, el día en que se
 * revise la app, los préstamos atrasados siguen siendo los mismos (con fechas fijas, todos saldrían
 * atrasados). La app usa el reloj real; Jest, el 11-12-2030 (src/mocks/node.js); Cypress, cy.clock.
 *
 * Casos de demostración (una prueba revisa que existan):
 * - Fantasía tiene 13 libros (el límite es 10 por género) y Teatro, ninguno;
 * - Cien años de soledad tiene sus 2 copias prestadas, y varios libros no tienen préstamos;
 * - María José Fuentes tiene préstamos activos, atrasados y devueltos, e Ignacio Vega, ninguno;
 * - un préstamo vence hoy (todavía activo) y otros se devolvieron con atraso.
 * Los ISBN usan el prefijo de Chile (978-956) y tienen el dígito verificador correcto.
 */
import { hoyEnChile, sumarDias } from '../../dominio/fechas.js'

export const GENEROS = [
  { id: 'fantasia', nombre: 'Fantasía' },
  { id: 'novela', nombre: 'Novela' },
  { id: 'ciencia-ficcion', nombre: 'Ciencia ficción' },
  { id: 'poesia', nombre: 'Poesía' },
  { id: 'historia', nombre: 'Historia' },
  { id: 'teatro', nombre: 'Teatro' },
]

export const LIBROS = [
  { id: 'el-hobbit', titulo: 'El hobbit', autor: 'J. R. R. Tolkien', isbn: '9789560000019', generoId: 'fantasia', anio: 1937, copiasTotales: 3 },
  { id: 'la-comunidad-del-anillo', titulo: 'La comunidad del anillo', autor: 'J. R. R. Tolkien', isbn: '9789560000026', generoId: 'fantasia', anio: 1954, copiasTotales: 2 },
  { id: 'las-dos-torres', titulo: 'Las dos torres', autor: 'J. R. R. Tolkien', isbn: '9789560000033', generoId: 'fantasia', anio: 1954, copiasTotales: 2 },
  { id: 'el-retorno-del-rey', titulo: 'El retorno del rey', autor: 'J. R. R. Tolkien', isbn: '9789560000040', generoId: 'fantasia', anio: 1955, copiasTotales: 2 },
  { id: 'un-mago-de-terramar', titulo: 'Un mago de Terramar', autor: 'Ursula K. Le Guin', isbn: '9789560000057', generoId: 'fantasia', anio: 1968, copiasTotales: 2 },
  { id: 'la-historia-interminable', titulo: 'La historia interminable', autor: 'Michael Ende', isbn: '9789560000064', generoId: 'fantasia', anio: 1979, copiasTotales: 3 },
  { id: 'momo', titulo: 'Momo', autor: 'Michael Ende', isbn: '9789560000071', generoId: 'fantasia', anio: 1973, copiasTotales: 2 },
  { id: 'el-ultimo-unicornio', titulo: 'El último unicornio', autor: 'Peter S. Beagle', isbn: '9789560000088', generoId: 'fantasia', anio: 1968, copiasTotales: 1 },
  { id: 'alicia-en-el-pais-de-las-maravillas', titulo: 'Alicia en el país de las maravillas', autor: 'Lewis Carroll', isbn: '9789560000095', generoId: 'fantasia', anio: 1865, copiasTotales: 2 },
  { id: 'el-leon-la-bruja-y-el-armario', titulo: 'El león, la bruja y el armario', autor: 'C. S. Lewis', isbn: '9789560000101', generoId: 'fantasia', anio: 1950, copiasTotales: 2 },
  { id: 'el-nombre-del-viento', titulo: 'El nombre del viento', autor: 'Patrick Rothfuss', isbn: '9789560000118', generoId: 'fantasia', anio: 2007, copiasTotales: 2 },
  { id: 'coraline', titulo: 'Coraline', autor: 'Neil Gaiman', isbn: '9789560000125', generoId: 'fantasia', anio: 2002, copiasTotales: 1 },
  { id: 'stardust', titulo: 'Stardust', autor: 'Neil Gaiman', isbn: '9789560000132', generoId: 'fantasia', anio: 1999, copiasTotales: 1 },
  { id: 'cien-anios-de-soledad', titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', isbn: '9789560000149', generoId: 'novela', anio: 1967, copiasTotales: 2 },
  { id: 'la-casa-de-los-espiritus', titulo: 'La casa de los espíritus', autor: 'Isabel Allende', isbn: '9789560000156', generoId: 'novela', anio: 1982, copiasTotales: 3 },
  { id: 'rayuela', titulo: 'Rayuela', autor: 'Julio Cortázar', isbn: '9789560000163', generoId: 'novela', anio: 1963, copiasTotales: 2 },
  { id: 'pedro-paramo', titulo: 'Pedro Páramo', autor: 'Juan Rulfo', isbn: '9789560000170', generoId: 'novela', anio: 1955, copiasTotales: 2 },
  { id: 'martin-rivas', titulo: 'Martín Rivas', autor: 'Alberto Blest Gana', isbn: '9789560000187', generoId: 'novela', anio: 1862, copiasTotales: 4 },
  { id: 'el-tunel', titulo: 'El túnel', autor: 'Ernesto Sabato', isbn: '9789560000194', generoId: 'novela', anio: 1948, copiasTotales: 2 },
  { id: 'don-quijote-de-la-mancha', titulo: 'Don Quijote de la Mancha', autor: 'Miguel de Cervantes', isbn: '9789560000200', generoId: 'novela', anio: 1605, copiasTotales: 3 },
  { id: 'orgullo-y-prejuicio', titulo: 'Orgullo y prejuicio', autor: 'Jane Austen', isbn: '9789560000217', generoId: 'novela', anio: 1813, copiasTotales: 2 },
  { id: 'fahrenheit-451', titulo: 'Fahrenheit 451', autor: 'Ray Bradbury', isbn: '9789560000224', generoId: 'ciencia-ficcion', anio: 1953, copiasTotales: 2 },
  { id: 'cronicas-marcianas', titulo: 'Crónicas marcianas', autor: 'Ray Bradbury', isbn: '9789560000231', generoId: 'ciencia-ficcion', anio: 1950, copiasTotales: 2 },
  { id: 'yo-robot', titulo: 'Yo, robot', autor: 'Isaac Asimov', isbn: '9789560000248', generoId: 'ciencia-ficcion', anio: 1950, copiasTotales: 2 },
  { id: 'fundacion', titulo: 'Fundación', autor: 'Isaac Asimov', isbn: '9789560000255', generoId: 'ciencia-ficcion', anio: 1951, copiasTotales: 2 },
  { id: 'dune', titulo: 'Dune', autor: 'Frank Herbert', isbn: '9789560000262', generoId: 'ciencia-ficcion', anio: 1965, copiasTotales: 2 },
  { id: 'la-mano-izquierda-de-la-oscuridad', titulo: 'La mano izquierda de la oscuridad', autor: 'Ursula K. Le Guin', isbn: '9789560000279', generoId: 'ciencia-ficcion', anio: 1969, copiasTotales: 1 },
  { id: 'frankenstein', titulo: 'Frankenstein', autor: 'Mary Shelley', isbn: '9789560000286', generoId: 'ciencia-ficcion', anio: 1818, copiasTotales: 2 },
  { id: 'veinte-poemas-de-amor-y-una-cancion-desesperada', titulo: 'Veinte poemas de amor y una canción desesperada', autor: 'Pablo Neruda', isbn: '9789560000293', generoId: 'poesia', anio: 1924, copiasTotales: 3 },
  { id: 'desolacion', titulo: 'Desolación', autor: 'Gabriela Mistral', isbn: '9789560000309', generoId: 'poesia', anio: 1922, copiasTotales: 2 },
  { id: 'canto-general', titulo: 'Canto general', autor: 'Pablo Neruda', isbn: '9789560000316', generoId: 'poesia', anio: 1950, copiasTotales: 2 },
  { id: 'altazor', titulo: 'Altazor', autor: 'Vicente Huidobro', isbn: '9789560000323', generoId: 'poesia', anio: 1931, copiasTotales: 1 },
  { id: 'poemas-y-antipoemas', titulo: 'Poemas y antipoemas', autor: 'Nicanor Parra', isbn: '9789560000330', generoId: 'poesia', anio: 1954, copiasTotales: 2 },
  { id: 'tala', titulo: 'Tala', autor: 'Gabriela Mistral', isbn: '9789560000347', generoId: 'poesia', anio: 1938, copiasTotales: 1 },
  { id: 'sapiens', titulo: 'Sapiens', autor: 'Yuval Noah Harari', isbn: '9789560000354', generoId: 'historia', anio: 2011, copiasTotales: 3 },
  { id: 'las-venas-abiertas-de-america-latina', titulo: 'Las venas abiertas de América Latina', autor: 'Eduardo Galeano', isbn: '9789560000361', generoId: 'historia', anio: 1971, copiasTotales: 2 },
  { id: 'historia-de-chile-1808-1994', titulo: 'Historia de Chile 1808-1994', autor: 'Simon Collier y William F. Sater', isbn: '9789560000378', generoId: 'historia', anio: 1996, copiasTotales: 2 },
  { id: 'el-diario-de-ana-frank', titulo: 'El diario de Ana Frank', autor: 'Ana Frank', isbn: '9789560000385', generoId: 'historia', anio: 1947, copiasTotales: 2 },
  { id: 'los-origenes-del-totalitarismo', titulo: 'Los orígenes del totalitarismo', autor: 'Hannah Arendt', isbn: '9789560000392', generoId: 'historia', anio: 1951, copiasTotales: 1 },
  { id: 'el-queso-y-los-gusanos', titulo: 'El queso y los gusanos', autor: 'Carlo Ginzburg', isbn: '9789560000408', generoId: 'historia', anio: 1976, copiasTotales: 1 },
]

export const USUARIOS = [
  { id: 'u-01', nombre: 'María José Fuentes', correo: 'maria.fuentes@lecturasparatodos.cl', tipo: 'estudiante' },
  { id: 'u-02', nombre: 'Tomás Rivera', correo: 'tomas.rivera@lecturasparatodos.cl', tipo: 'estudiante' },
  { id: 'u-03', nombre: 'Camila Soto', correo: 'camila.soto@lecturasparatodos.cl', tipo: 'estudiante' },
  { id: 'u-04', nombre: 'Benjamín Rojas', correo: 'benjamin.rojas@lecturasparatodos.cl', tipo: 'comunidad' },
  { id: 'u-05', nombre: 'Carolina Díaz', correo: 'carolina.diaz@lecturasparatodos.cl', tipo: 'docente' },
  { id: 'u-06', nombre: 'Matías Contreras', correo: 'matias.contreras@lecturasparatodos.cl', tipo: 'estudiante' },
  { id: 'u-07', nombre: 'Valentina Muñoz', correo: 'valentina.munoz@lecturasparatodos.cl', tipo: 'comunidad' },
  { id: 'u-08', nombre: 'Diego Herrera', correo: 'diego.herrera@lecturasparatodos.cl', tipo: 'estudiante' },
  { id: 'u-09', nombre: 'Fernanda Silva', correo: 'fernanda.silva@lecturasparatodos.cl', tipo: 'comunidad' },
  { id: 'u-10', nombre: 'Joaquín Morales', correo: 'joaquin.morales@lecturasparatodos.cl', tipo: 'estudiante' },
  { id: 'u-11', nombre: 'Patricia Navarro', correo: 'patricia.navarro@lecturasparatodos.cl', tipo: 'docente' },
  { id: 'u-12', nombre: 'Ignacio Vega', correo: 'ignacio.vega@lecturasparatodos.cl', tipo: 'comunidad' },
]

// Días respecto de hoy: prestado y vence (negativo: en el pasado), y devuelto (null si no ha vuelto).
// Los estudiantes y la comunidad tienen 14 días; los docentes, 21.
const PRESTAMOS = [
  { id: 'p-01', libroId: 'el-hobbit', usuarioId: 'u-01', prestado: -10, vence: 4, devuelto: null },
  { id: 'p-02', libroId: 'cien-anios-de-soledad', usuarioId: 'u-01', prestado: -20, vence: -6, devuelto: null },
  { id: 'p-03', libroId: 'rayuela', usuarioId: 'u-01', prestado: -40, vence: -26, devuelto: -28 },
  { id: 'p-04', libroId: 'dune', usuarioId: 'u-01', prestado: -60, vence: -46, devuelto: -40 },
  { id: 'p-05', libroId: 'cien-anios-de-soledad', usuarioId: 'u-02', prestado: -5, vence: 9, devuelto: null },
  { id: 'p-06', libroId: 'la-comunidad-del-anillo', usuarioId: 'u-02', prestado: -14, vence: 0, devuelto: null },
  { id: 'p-07', libroId: 'el-nombre-del-viento', usuarioId: 'u-02', prestado: -13, vence: 1, devuelto: null },
  { id: 'p-08', libroId: 'fahrenheit-451', usuarioId: 'u-03', prestado: -18, vence: -4, devuelto: null },
  { id: 'p-09', libroId: 'el-hobbit', usuarioId: 'u-03', prestado: -3, vence: 11, devuelto: null },
  { id: 'p-10', libroId: 'alicia-en-el-pais-de-las-maravillas', usuarioId: 'u-03', prestado: -50, vence: -36, devuelto: -37 },
  { id: 'p-11', libroId: 'veinte-poemas-de-amor-y-una-cancion-desesperada', usuarioId: 'u-04', prestado: -7, vence: 7, devuelto: null },
  { id: 'p-12', libroId: 'desolacion', usuarioId: 'u-04', prestado: -30, vence: -16, devuelto: -17 },
  { id: 'p-13', libroId: 'el-leon-la-bruja-y-el-armario', usuarioId: 'u-04', prestado: -3, vence: 11, devuelto: null },
  { id: 'p-14', libroId: 'sapiens', usuarioId: 'u-05', prestado: -12, vence: 9, devuelto: null },
  { id: 'p-15', libroId: 'las-venas-abiertas-de-america-latina', usuarioId: 'u-05', prestado: -25, vence: -4, devuelto: null },
  { id: 'p-16', libroId: 'la-casa-de-los-espiritus', usuarioId: 'u-05', prestado: -9, vence: 12, devuelto: null },
  { id: 'p-17', libroId: 'la-historia-interminable', usuarioId: 'u-06', prestado: -2, vence: 12, devuelto: null },
  { id: 'p-18', libroId: 'momo', usuarioId: 'u-06', prestado: -9, vence: 5, devuelto: null },
  { id: 'p-19', libroId: 'un-mago-de-terramar', usuarioId: 'u-06', prestado: -19, vence: -5, devuelto: null },
  { id: 'p-20', libroId: 'martin-rivas', usuarioId: 'u-07', prestado: -16, vence: -2, devuelto: null },
  { id: 'p-21', libroId: 'pedro-paramo', usuarioId: 'u-07', prestado: -8, vence: 6, devuelto: null },
  { id: 'p-22', libroId: 'las-dos-torres', usuarioId: 'u-07', prestado: -2, vence: 12, devuelto: null },
  { id: 'p-23', libroId: 'el-retorno-del-rey', usuarioId: 'u-07', prestado: -2, vence: 12, devuelto: null },
  { id: 'p-24', libroId: 'yo-robot', usuarioId: 'u-08', prestado: -1, vence: 13, devuelto: null },
  { id: 'p-25', libroId: 'fundacion', usuarioId: 'u-08', prestado: -22, vence: -8, devuelto: -9 },
  { id: 'p-26', libroId: 'don-quijote-de-la-mancha', usuarioId: 'u-08', prestado: -45, vence: -31, devuelto: -30 },
  { id: 'p-27', libroId: 'cronicas-marcianas', usuarioId: 'u-09', prestado: -6, vence: 8, devuelto: null },
  { id: 'p-28', libroId: 'el-tunel', usuarioId: 'u-09', prestado: -11, vence: 3, devuelto: null },
  { id: 'p-29', libroId: 'frankenstein', usuarioId: 'u-09', prestado: -10, vence: 4, devuelto: null },
  { id: 'p-30', libroId: 'coraline', usuarioId: 'u-10', prestado: -4, vence: 10, devuelto: null },
  { id: 'p-31', libroId: 'stardust', usuarioId: 'u-10', prestado: -35, vence: -21, devuelto: -20 },
  { id: 'p-32', libroId: 'orgullo-y-prejuicio', usuarioId: 'u-10', prestado: -21, vence: -7, devuelto: -10 },
  { id: 'p-33', libroId: 'altazor', usuarioId: 'u-11', prestado: -15, vence: 6, devuelto: null },
  { id: 'p-34', libroId: 'poemas-y-antipoemas', usuarioId: 'u-11', prestado: -27, vence: -6, devuelto: null },
  { id: 'p-35', libroId: 'el-ultimo-unicornio', usuarioId: 'u-11', prestado: -40, vence: -19, devuelto: -19 },
]

/** Los datos con las fechas de los préstamos calculadas desde hoy en Chile, según el reloj recibido. */
export function biblioteca(ahora) {
  const hoy = hoyEnChile(ahora)
  const prestamos = PRESTAMOS.map(({ prestado, vence, devuelto, ...prestamo }) => ({
    ...prestamo,
    fechaPrestamo: sumarDias(hoy, prestado),
    fechaDevolucionPrevista: sumarDias(hoy, vence),
    fechaDevuelto: devuelto === null ? null : sumarDias(hoy, devuelto),
  }))
  return { generos: GENEROS, libros: LIBROS, usuarios: USUARIOS, prestamos }
}
