import { createContext } from 'react'

/** Verdadero desde la primera navegación dentro de la app: el título de cada página nueva recibe el foco. */
export const NavegacionContext = createContext(false)
