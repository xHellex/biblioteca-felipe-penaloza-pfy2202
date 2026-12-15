import { contar, formatearFecha, textoCopias } from './formato.js'

describe('formatearFecha: el día como se escribe en Chile', () => {
  test.each([['2030-12-11', '11-12-2030'], ['2031-01-05', '05-01-2031']])('%s → %s', (iso, texto) => {
    expect(formatearFecha(iso)).toBe(texto)
  })
})

describe('textoCopias: "2 de 5 disponibles"', () => {
  test.each([
    [2, 5, '2 de 5 disponibles'],
    [0, 2, '0 de 2 disponibles'],
    [1, 1, '1 de 1 disponible'],
    [0, 1, '0 de 1 disponible'],
  ])('%i de %i → %s', (disponibles, totales, texto) => {
    expect(textoCopias(disponibles, totales)).toBe(texto)
  })
})

describe('contar: el número con la palabra en singular o plural', () => {
  test.each([[0, '0 atrasados'], [1, '1 atrasado'], [3, '3 atrasados']])('%i → %s', (n, texto) => {
    expect(contar(n, 'atrasado', 'atrasados')).toBe(texto)
  })
})
