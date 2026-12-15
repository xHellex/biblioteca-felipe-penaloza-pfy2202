/** Una fecha 'YYYY-MM-DD' como se escribe en Chile: '11-12-2030'. Sin pasar por Date (no hay hora ni zona). */
export const formatearFecha = (fecha) => fecha.split('-').reverse().join('-')

/** El número con la palabra en singular o plural: "1 atrasado", "3 atrasados". */
export const contar = (n, singular, plural) => `${n} ${n === 1 ? singular : plural}`

/** Las copias de un libro como se leen en la tarjeta: "2 de 5 disponibles" ("1 de 1 disponible"). */
export const textoCopias = (disponibles, totales) => `${disponibles} de ${totales} ${totales === 1 ? 'disponible' : 'disponibles'}`

/** Los tipos de usuario, como se muestran. */
export const TIPOS_USUARIO = { estudiante: 'Estudiante', docente: 'Docente', comunidad: 'Comunidad' }
