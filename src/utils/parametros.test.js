import { conParametro } from './parametros.js'

describe('conParametro', () => {
  test('devuelve una copia con el parámetro cambiado y conserva los demás', () => {
    const previos = new URLSearchParams('categoria=cardio&simular=red')

    expect(conParametro(previos, 'categoria', 'fuerza').toString()).toBe('categoria=fuerza&simular=red')
  })

  test('un valor vacío quita el parámetro', () => {
    const previos = new URLSearchParams('categoria=cardio&simular=red')

    expect(conParametro(previos, 'simular', '').toString()).toBe('categoria=cardio')
  })

  test('los parámetros anteriores no cambian: se trabaja sobre una copia', () => {
    const previos = new URLSearchParams('categoria=cardio&simular=red')

    const siguientes = conParametro(previos, 'categoria', 'fuerza')
    conParametro(previos, 'simular', '')

    expect(siguientes).not.toBe(previos)
    expect(previos.toString()).toBe('categoria=cardio&simular=red')
  })
})
