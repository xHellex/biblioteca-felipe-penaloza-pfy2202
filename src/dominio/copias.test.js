import { resumenCopias } from './copias.js'

const activo = { fechaDevuelto: null }
const devuelto = { fechaDevuelto: '2030-12-01' }

describe('resumenCopias: las copias prestadas y disponibles de un libro', () => {
  test('sin préstamos, todas las copias están disponibles', () => {
    expect(resumenCopias(3, [])).toEqual({ copiasTotales: 3, copiasPrestadas: 0, copiasDisponibles: 3 })
  })

  test('cuenta solo los préstamos sin devolver (activos o atrasados)', () => {
    expect(resumenCopias(5, [activo, devuelto, activo, devuelto])).toEqual({ copiasTotales: 5, copiasPrestadas: 2, copiasDisponibles: 3 })
  })

  test('con todas las copias prestadas, quedan 0 disponibles', () => {
    expect(resumenCopias(2, [activo, activo])).toEqual({ copiasTotales: 2, copiasPrestadas: 2, copiasDisponibles: 0 })
  })

  test('las disponibles nunca son negativas, aunque los datos tengan más préstamos que copias', () => {
    expect(resumenCopias(1, [activo, activo]).copiasDisponibles).toBe(0)
  })
})
