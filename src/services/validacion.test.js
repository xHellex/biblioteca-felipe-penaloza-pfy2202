import { esEnteroNoNegativo, esEnteroPositivo, esTexto } from './validacion.js'

describe('validaciones de forma', () => {
  test('esTexto acepta un texto con contenido y rechaza el vacío y lo que no es texto', () => {
    expect(esTexto('Plancha')).toBe(true)
    expect([esTexto(''), esTexto(null), esTexto(3)]).toEqual([false, false, false])
  })

  test('esEnteroPositivo (minutos, series, repeticiones) rechaza 0, negativos, decimales y textos', () => {
    expect(esEnteroPositivo(30)).toBe(true)
    expect([0, -5, 2.5, '30', Number.NaN].map(esEnteroPositivo)).toEqual([false, false, false, false, false])
  })

  test('esEnteroNoNegativo (copias prestadas o disponibles) acepta 0 y rechaza negativos y decimales', () => {
    expect(esEnteroNoNegativo(0)).toBe(true)
    expect([-1, 1.5, null].map(esEnteroNoNegativo)).toEqual([false, false, false])
  })
})
