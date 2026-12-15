import { useApolloClient } from '@apollo/client/react'
import { render, screen } from '@testing-library/react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router'
import App, { Proveedores } from './App.jsx'

/** Un componente que usa los tres proveedores: si alguno falta, el hook lanza un error. */
function Sonda() {
  const tieneCacheRest = useSelector((estado) => 'api' in estado)
  const cliente = useApolloClient()
  const { pathname } = useLocation()
  return <p>{`${tieneCacheRest} ${Boolean(cliente)} ${pathname}`}</p>
}

describe('App', () => {
  test('Proveedores entrega a la app el store de Redux, el cliente Apollo y el router', () => {
    render(<Proveedores><Sonda /></Proveedores>)

    expect(screen.getByText('true true /')).toBeInTheDocument()
  })

  test('muestra la portada de la biblioteca', async () => {
    render(<App />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Lecturas para Todos' })).toBeInTheDocument()
  })
})
