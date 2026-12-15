import { screen } from '@testing-library/react'
import { renderizarApp } from '../../test/renderizar.jsx'

// En su propio archivo: React.lazy recuerda la página ya descargada, así que debe ser la primera visita
test('cada página se carga aparte (React.lazy): mientras llega, la plantilla ya está y avisa "Cargando página…"', async () => {
  renderizarApp('/usuarios')

  expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Cargando página…')
  expect(await screen.findByRole('heading', { level: 1, name: 'Personas registradas' })).toBeInTheDocument()
})
