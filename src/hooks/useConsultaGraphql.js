import { useQuery } from '@apollo/client/react'
import { useEffect, useMemo } from 'react'
import { traducirErrorGraphql } from '../graphql/errores.js'
import { interpretarLibroConPrestatarios, interpretarUsuarioConPrestamos } from '../graphql/interpretar.js'
import { PRESTAMOS_DE_USUARIO, PRESTATARIOS_DE_LIBRO } from '../graphql/operaciones.js'
import { registrarErrorApi } from '../services/mensajes.js'

/**
 * Una consulta GraphQL con los estados de la interfaz: { datos, error, cargando, actualizando, recargar }.
 * El error ya viene traducido a la tabla de mensajes (los mismos tipos que REST) y se registra una vez.
 * interpretar valida la respuesta; tiene que ser una función estable (definida fuera del componente).
 */
function useConsultaGraphql(consulta, { variables, simular, interpretar, contexto }) {
  const simularError = simular === 'graphql'
  const { data, loading, error, refetch } = useQuery(consulta, {
    // La variable simular NO está declarada en la consulta, a propósito. Existe solo para el modo
    // demostración: activarlo con los datos a la vista no remonta el componente, y Apollo no vuelve a
    // pedir si solo cambian context y fetchPolicy; con otra variable es otra consulta y sí pide. Como la
    // consulta no la declara, no cambia dónde guarda Apollo los datos. En uso normal no se envía.
    variables: simularError ? { ...variables, simular } : variables,
    // Modo demostración (solución de S8): el mock responde un error GraphQL al ver este encabezado.
    // network-only para que la caché no tape el error simulado con datos guardados.
    context: simularError ? { headers: { 'x-simular': 'graphql' } } : undefined,
    fetchPolicy: simularError ? 'network-only' : 'cache-first',
  })

  const { datos, errorApi } = useMemo(() => {
    if (error) return { datos: null, errorApi: traducirErrorGraphql(error) }
    if (!data) return { datos: null, errorApi: null }
    try {
      return { datos: interpretar(data), errorApi: null }
    } catch (errorForma) {
      return { datos: null, errorApi: errorForma }
    }
  }, [data, error, interpretar])

  // Cada error nuevo (el primero y el de cada Reintentar que vuelve a fallar) queda registrado una vez
  useEffect(() => {
    if (errorApi) registrarErrorApi(contexto, errorApi)
  }, [errorApi, contexto])

  return {
    datos,
    error: loading ? null : errorApi,
    cargando: loading && !datos,
    actualizando: loading && Boolean(datos),
    /**
     * Vuelve a pedir la consulta. Devuelve una promesa que se cumple cuando la recarga termina, para
     * esperarla o encadenar otra acción (feedback de S8, punto 2). Nunca se rechaza: si la recarga falla,
     * el error llega por `error`, ya traducido y registrado, igual que en la primera carga. Así el botón
     * Reintentar puede llamarla sin esperar y no queda una promesa rechazada sin manejar.
     * @returns {Promise<undefined>}
     */
    recargar: () => refetch().then(() => undefined, () => undefined),
  }
}

const delUsuario = (data) => interpretarUsuarioConPrestamos(data.usuario)
const delLibro = (data) => interpretarLibroConPrestatarios(data.libro)

/** RF1: un usuario con sus préstamos (título, autor, ISBN y fechas), por GraphQL. */
export const usePrestamosDeUsuario = (id, { simular } = {}) => useConsultaGraphql(PRESTAMOS_DE_USUARIO, {
  variables: { id }, simular, interpretar: delUsuario, contexto: 'Cargar los préstamos del usuario',
})

/** RF2: las copias de un libro y quién las tiene, por GraphQL. */
export const usePrestatariosDeLibro = (id, { simular } = {}) => useConsultaGraphql(PRESTATARIOS_DE_LIBRO, {
  variables: { id }, simular, interpretar: delLibro, contexto: 'Cargar quién tiene el libro',
})
