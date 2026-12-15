import { render, screen } from '@testing-library/react'
import { TERMINOS_TECNICOS } from '../../../test/lenguaje.js'
import FallaArranque from './FallaArranque.jsx'

describe('FallaArranque', () => {
  test('si el servicio no inicia, pide recargar sin términos técnicos', () => {
    render(<FallaArranque motivo="servicio" />)

    const aviso = screen.getByRole('alert')
    expect(screen.getByRole('heading', { level: 1, name: 'No pudimos abrir la biblioteca' })).toBeInTheDocument()
    expect(aviso).toHaveTextContent(/Recarga la página/)
    expect(aviso).not.toHaveTextContent(TERMINOS_TECNICOS)
  })

  test('si el navegador no lo permite, sugiere otra ventana sin términos técnicos', () => {
    render(<FallaArranque motivo="navegador" />)

    const aviso = screen.getByRole('alert')
    expect(screen.getByRole('heading', { level: 1, name: 'Este navegador no puede abrir la biblioteca' })).toBeInTheDocument()
    expect(aviso).toHaveTextContent(/ventana normal/)
    expect(aviso).not.toHaveTextContent(TERMINOS_TECNICOS)
  })
})
