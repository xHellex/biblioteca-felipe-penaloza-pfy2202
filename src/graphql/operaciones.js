import { gql } from '@apollo/client'

/*
 * Las consultas GraphQL de la biblioteca: los datos relacionados, que en REST pedirían varias
 * peticiones. Apollo agrega __typename a cada objeto; con __typename e id normaliza su caché.
 */

/** RF1: un usuario con sus préstamos (título, autor, ISBN y fechas), del más reciente al más antiguo. */
export const PRESTAMOS_DE_USUARIO = gql`
  query PrestamosDeUsuario($id: ID!) {
    usuario(id: $id) {
      id
      nombre
      tipo
      prestamos {
        id
        estado
        fechaPrestamo
        fechaDevolucionPrevista
        fechaDevuelto
        libro {
          id
          titulo
          autor
          isbn
        }
      }
    }
  }
`

/** RF2: las copias de un libro y quién tiene las prestadas, del que vence primero al último. */
export const PRESTATARIOS_DE_LIBRO = gql`
  query PrestatariosDeLibro($id: ID!) {
    libro(id: $id) {
      id
      titulo
      copiasTotales
      copiasPrestadas
      copiasDisponibles
      prestamosActivos {
        id
        estado
        fechaPrestamo
        fechaDevolucionPrevista
        usuario {
          id
          nombre
          tipo
        }
      }
    }
  }
`
