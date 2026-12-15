import { esFechaIso, hoyEnChile, sumarDias } from './fechas.js'

// Fechas de 2030: si el código leyera la fecha del equipo en vez del reloj, las pruebas fallarían
describe('hoyEnChile: el día de hoy en Chile, como YYYY-MM-DD, según el reloj recibido', () => {
  test('en horario de verano (UTC−3), el día cambia a las 03:00 UTC', () => {
    expect(hoyEnChile(new Date('2030-12-12T02:59:59Z'))).toBe('2030-12-11')
    expect(hoyEnChile(new Date('2030-12-12T03:00:00Z'))).toBe('2030-12-12')
  })

  test('en horario de invierno (UTC−4), el día cambia a las 04:00 UTC', () => {
    expect(hoyEnChile(new Date('2030-07-15T03:59:59Z'))).toBe('2030-07-14')
    expect(hoyEnChile(new Date('2030-07-15T04:00:00Z'))).toBe('2030-07-15')
  })

  test('el último día del año en Chile, cuando en UTC ya es el año siguiente', () => {
    expect(hoyEnChile(new Date('2031-01-01T02:30:00Z'))).toBe('2030-12-31')
  })
})

describe('esFechaIso: una fecha sin hora, YYYY-MM-DD, que existe en el calendario', () => {
  test.each(['2030-12-11', '2030-02-28', '2032-02-29', '2030-01-01'])('%s es válida', (fecha) => {
    expect(esFechaIso(fecha)).toBe(true)
  })

  test.each([
    ['con hora', '2030-12-11T10:00:00'],
    ['un día que no existe', '2030-02-30'],
    ['el 29 de febrero de un año no bisiesto', '2030-02-29'],
    ['un mes que no existe', '2030-13-01'],
    ['otro formato', '11-12-2030'],
    ['sin ceros a la izquierda', '2030-1-5'],
    ['vacía', ''],
    ['un objeto Date', new Date('2030-12-11')],
    ['null', null],
  ])('rechaza una fecha %s', (_caso, fecha) => {
    expect(esFechaIso(fecha)).toBe(false)
  })
})

describe('sumarDias: una fecha YYYY-MM-DD movida n días (negativo: hacia atrás)', () => {
  test.each([
    ['2030-12-11', 0, '2030-12-11'],
    ['2030-12-11', 14, '2030-12-25'],
    ['2030-12-11', -20, '2030-11-21'],
    ['2030-12-25', 10, '2031-01-04'],
    ['2031-01-04', -10, '2030-12-25'],
    ['2032-02-28', 1, '2032-02-29'],
    ['2030-02-28', 1, '2030-03-01'],
  ])('%s %+d días → %s', (fecha, dias, esperada) => {
    expect(sumarDias(fecha, dias)).toBe(esperada)
  })

  test('cruzar el cambio de horario de Chile no corre el día (se calcula en días, sin horas)', () => {
    expect(sumarDias('2030-04-05', 2)).toBe('2030-04-07')
    expect(sumarDias('2030-09-06', 2)).toBe('2030-09-08')
  })
})
