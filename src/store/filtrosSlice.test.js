import filtros, { busquedaCambiada, estadoPrestamosElegido, generoElegido } from './filtrosSlice.js'

const inicial = () => filtros(undefined, { type: '@@INIT' })

describe('filtrosSlice: el reducer como función pura', () => {
  test('el estado inicial: sin género, sin búsqueda y todos los préstamos', () => {
    expect(inicial()).toEqual({ generoId: null, busqueda: '', estadoPrestamos: 'todos' })
  })

  test('generoElegido cambia el género; null o vacío lo quitan', () => {
    const conGenero = filtros(inicial(), generoElegido('poesia'))
    expect(conGenero.generoId).toBe('poesia')
    expect(filtros(conGenero, generoElegido(null)).generoId).toBeNull()
    expect(filtros(conGenero, generoElegido('')).generoId).toBeNull()
  })

  test('busquedaCambiada guarda el texto tal como se escribe', () => {
    expect(filtros(inicial(), busquedaCambiada('  Neruda ')).busqueda).toBe('  Neruda ')
  })

  test('estadoPrestamosElegido acepta todos, activos y atrasados; otro valor no cambia nada', () => {
    const atrasados = filtros(inicial(), estadoPrestamosElegido('atrasados'))
    expect(atrasados.estadoPrestamos).toBe('atrasados')
    expect(filtros(atrasados, estadoPrestamosElegido('activos')).estadoPrestamos).toBe('activos')
    expect(filtros(atrasados, estadoPrestamosElegido('perdidos'))).toBe(atrasados)
  })

  test('no modifica el estado recibido (devuelve uno nuevo)', () => {
    const antes = Object.freeze(inicial())

    const despues = filtros(antes, generoElegido('historia'))

    expect(despues).not.toBe(antes)
    expect(antes.generoId).toBeNull()
  })

  test('cada acción cambia solo su campo', () => {
    const estado = { generoId: 'poesia', busqueda: 'mistral', estadoPrestamos: 'activos' }
    expect(filtros(estado, generoElegido('teatro'))).toEqual({ ...estado, generoId: 'teatro' })
    expect(filtros(estado, busquedaCambiada('parra'))).toEqual({ ...estado, busqueda: 'parra' })
    expect(filtros(estado, estadoPrestamosElegido('todos'))).toEqual({ ...estado, estadoPrestamos: 'todos' })
  })
})
