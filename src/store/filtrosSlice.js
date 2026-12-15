import { createSlice } from '@reduxjs/toolkit'

/** Los filtros de los préstamos de un usuario: al día (activos dentro del plazo), atrasados o todos. */
const ESTADOS_PRESTAMOS = new Set(['todos', 'alDia', 'atrasados'])

/**
 * El estado de la interfaz que comparten varias vistas: el género del catálogo (reflejado en la URL,
 * ver hooks/useGeneroEnUrl.js), la búsqueda y el filtro de préstamos. Los datos de la API no van
 * aquí: viven en la caché de RTK Query y de Apollo.
 */
const filtrosSlice = createSlice({
  name: 'filtros',
  initialState: { generoId: null, busqueda: '', estadoPrestamos: 'todos' },
  // Cada reducer devuelve un estado nuevo (no modifica el recibido)
  reducers: {
    generoElegido: (estado, { payload }) => ({ ...estado, generoId: payload || null }),
    busquedaCambiada: (estado, { payload }) => ({ ...estado, busqueda: payload }),
    estadoPrestamosElegido: (estado, { payload }) => (ESTADOS_PRESTAMOS.has(payload) ? { ...estado, estadoPrestamos: payload } : estado),
  },
})

export const { generoElegido, busquedaCambiada, estadoPrestamosElegido } = filtrosSlice.actions
export default filtrosSlice.reducer
