import { configureStore } from '@reduxjs/toolkit'
import { api } from './api.js'
import filtros from './filtrosSlice.js'

/**
 * Crea el store de Redux: los filtros de la interfaz y la caché de RTK Query. La app crea uno al
 * arrancar; las pruebas crean uno nuevo por prueba, para que el estado y la caché de una no pasen
 * a la siguiente.
 */
export function crearStore(estadoInicial) {
  return configureStore({
    reducer: { filtros, [api.reducerPath]: api.reducer },
    middleware: (porDefecto) => porDefecto().concat(api.middleware),
    preloadedState: estadoInicial,
  })
}
