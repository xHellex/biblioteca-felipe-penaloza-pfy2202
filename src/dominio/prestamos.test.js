import { estadoPrestamo } from './prestamos.js'

// El reloj de las pruebas: el 11 de diciembre de 2030 al mediodía en Chile (UTC−3 en verano)
const AHORA = new Date('2030-12-11T15:00:00Z')
const prestamo = (fechaDevolucionPrevista, fechaDevuelto = null) => ({
  fechaPrestamo: '2030-11-27',
  fechaDevolucionPrevista,
  fechaDevuelto,
})

describe('estadoPrestamo: activo, atrasado o devuelto, según el reloj recibido', () => {
  test('vence mañana → activo', () => {
    expect(estadoPrestamo(prestamo('2030-12-12'), AHORA)).toBe('activo')
  })

  test('vence hoy → activo: el día que vence todavía no cuenta como atraso', () => {
    expect(estadoPrestamo(prestamo('2030-12-11'), AHORA)).toBe('activo')
  })

  test('venció ayer → atrasado', () => {
    expect(estadoPrestamo(prestamo('2030-12-10'), AHORA)).toBe('atrasado')
  })

  test('el día de vencimiento termina a la medianoche de Chile, no a la de UTC', () => {
    // 23:59:59 del 11 en Chile: en UTC ya es el 12
    expect(estadoPrestamo(prestamo('2030-12-11'), new Date('2030-12-12T02:59:59Z'))).toBe('activo')
    // 00:00 del 12 en Chile
    expect(estadoPrestamo(prestamo('2030-12-11'), new Date('2030-12-12T03:00:00Z'))).toBe('atrasado')
  })

  test('a las 23:30 de Chile del día que vence → activo (en UTC ya es el día siguiente)', () => {
    expect(estadoPrestamo(prestamo('2030-12-11'), new Date('2030-12-12T02:30:00Z'))).toBe('activo')
  })

  test('a las 00:30 de Chile del día siguiente → atrasado', () => {
    expect(estadoPrestamo(prestamo('2030-12-11'), new Date('2030-12-12T03:30:00Z'))).toBe('atrasado')
  })

  test('en invierno (UTC−4), el día también termina a la medianoche de Chile', () => {
    expect(estadoPrestamo(prestamo('2030-07-14'), new Date('2030-07-15T03:59:59Z'))).toBe('activo')
    expect(estadoPrestamo(prestamo('2030-07-14'), new Date('2030-07-15T04:00:00Z'))).toBe('atrasado')
  })

  test('devuelto a tiempo → devuelto', () => {
    expect(estadoPrestamo(prestamo('2030-12-10', '2030-12-09'), AHORA)).toBe('devuelto')
  })

  test('devuelto con atraso → devuelto: el atraso solo cuenta mientras el libro no vuelve', () => {
    expect(estadoPrestamo(prestamo('2030-12-01', '2030-12-08'), AHORA)).toBe('devuelto')
  })
})
