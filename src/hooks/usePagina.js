import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router'
import { ErrorApi } from '../services/mensajes.js'
import { seleccionarGeneroId } from '../store/selectores.js'

/** Título de la pestaña del navegador: "El hobbit · Lecturas para Todos". */
export function useTituloPagina(titulo) {
  useEffect(() => {
    document.title = `${titulo} · Lecturas para Todos`
  }, [titulo])
}

const SIMULACIONES_REST = new Set(['servidor', 'red', 'forma'])

/** El modo demostración de la página (?simular=): el valor para REST y el de GraphQL, cada uno solo si aplica. */
export function useModoDemostracion() {
  const [parametros] = useSearchParams()
  const simular = parametros.get('simular')
  return {
    rest: SIMULACIONES_REST.has(simular) ? simular : undefined,
    graphql: simular === 'graphql' ? simular : undefined,
  }
}

/** La ruta del catálogo con el género elegido (Redux): así el menú y "Volver al catálogo" lo conservan. */
export function useRutaCatalogo() {
  const generoId = useSelector(seleccionarGeneroId)
  return generoId ? `/libros?genero=${encodeURIComponent(generoId)}` : '/libros'
}

/**
 * El resultado de un hook de RTK Query con los estados de MensajeEstado (los mismos de los hooks de
 * GraphQL): cargando mientras pide sin datos que mostrar (la primera vez y al reintentar tras un error;
 * ahí isLoading de RTK es false), actualizando con datos a la vista, y el error de la tabla de
 * mensajes, oculto mientras se reintenta.
 */
export function consultaRest({ data, isFetching, error, refetch }) {
  const visible = error && !isFetching && error.tipo !== 'cancelada'
  return {
    cargando: isFetching && data === undefined,
    actualizando: isFetching && data !== undefined,
    error: visible ? new ErrorApi(error.tipo, { status: error.status, mensaje: error.mensaje }) : null,
    recargar: refetch,
  }
}
