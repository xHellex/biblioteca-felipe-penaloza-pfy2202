import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { libro } from '../../../test/datosComponentes.js'
import { ErrorApi } from '../../services/mensajes.js'
import FichaLibro from './FichaLibro.jsx'

const LISTA = { cargando: false, actualizando: false, error: null, recargar: jest.fn() }
const renderizar = (props) => render(<MemoryRouter><FichaLibro consulta={LISTA} {...props} /></MemoryRouter>)
const ficha = () => screen.getByRole('region', { name: 'Datos del libro' })

describe('FichaLibro: los datos de un libro o el estado de su consulta (feedback de S8, punto 4)', () => {
  test('con el libro y su género: la insignia (con "Género:" para los lectores), el autor, el ISBN y el año', () => {
    renderizar({ libro, genero: { id: 'fantasia', nombre: 'Fantasía' } })

    expect(within(ficha()).getByText('Fantasía')).toBeVisible()
    expect(within(ficha()).getByText('Género:', { exact: false })).toHaveClass('sr-only')
    expect(within(ficha()).getByText('J. R. R. Tolkien')).toBeVisible()
    expect(within(ficha()).getByText('ISBN 9789560000019 · 1937')).toBeVisible()
  })

  test('sin el género todavía (la lista de géneros no llegó): los datos sin insignia', () => {
    renderizar({ libro })

    expect(within(ficha()).queryByText('Género:', { exact: false })).not.toBeInTheDocument()
    expect(within(ficha()).getByText('J. R. R. Tolkien')).toBeVisible()
  })

  test('sin el libro, mientras carga: el aviso de carga', () => {
    renderizar({ consulta: { ...LISTA, cargando: true } })

    expect(within(ficha()).getByText('Cargando los datos del libro…')).toBeInTheDocument()
  })

  test('sin el libro, si no existe: el mensaje y el enlace al catálogo', () => {
    renderizar({ consulta: { ...LISTA, error: new ErrorApi('no-encontrado', { status: 404 }) } })

    expect(within(ficha()).getByRole('alert')).toBeInTheDocument()
    expect(within(ficha()).getByRole('link', { name: 'Ver el catálogo' })).toHaveAttribute('href', '/libros')
  })
})
