import { renderHook } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useModoDemostracion } from './usePagina.js'

describe('useModoDemostracion', () => {
  // Cada API recibe solo lo que sabe simular: REST el servicio, la red y la forma; GraphQL sus préstamos
  test.each([
    ['servidor', { rest: 'servidor', graphql: undefined }],
    ['red', { rest: 'red', graphql: undefined }],
    ['forma', { rest: 'forma', graphql: undefined }],
    ['graphql', { rest: undefined, graphql: 'graphql' }],
    ['otra', { rest: undefined, graphql: undefined }],
  ])('?simular=%s llega a %o', (simular, esperado) => {
    const envoltorio = ({ children }) => <MemoryRouter initialEntries={[`/?simular=${simular}`]}>{children}</MemoryRouter>
    const { result } = renderHook(() => useModoDemostracion(), { wrapper: envoltorio })

    expect(result.current).toEqual(esperado)
  })

  test('sin ?simular= ninguna API simula', () => {
    const { result } = renderHook(() => useModoDemostracion(), { wrapper: MemoryRouter })

    expect(result.current).toEqual({ rest: undefined, graphql: undefined })
  })
})
