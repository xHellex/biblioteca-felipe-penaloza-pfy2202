import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorApi } from '../../services/mensajes.js'
import MensajeEstado from './MensajeEstado.jsx'

const VACIO = { titulo: 'Teatro no tiene libros todavía', detalle: 'Prueba con otro género.' }

describe('MensajeEstado · los cuatro estados', () => {
  test('cargando (primera vez, sin datos): un aviso visible que también anuncian los lectores de pantalla', () => {
    render(<MensajeEstado consulta={{ cargando: true }} textoCargando="Cargando libros…" />)
    const aviso = screen.getByRole('status')

    expect(aviso).toHaveTextContent('Cargando libros…')
    expect(aviso).not.toHaveClass('sr-only')
    expect(screen.queryByText('Actualizando…')).not.toBeInTheDocument()
  })

  test('actualizando (con datos a la vista): el aviso "Actualizando…" se ve, no queda solo para lectores de pantalla', () => {
    render(<MensajeEstado consulta={{ actualizando: true }} textoCargando="Cargando libros…" />)
    const aviso = screen.getByRole('status')

    expect(aviso).toHaveTextContent('Actualizando…')
    expect(aviso).not.toHaveClass('sr-only')
    expect(screen.queryByText('Cargando libros…')).not.toBeInTheDocument()
  })

  test('error que se puede reintentar: título, mensaje, sugerencia y Reintentar', async () => {
    const usuario = userEvent.setup()
    const recargar = jest.fn()
    render(<MensajeEstado consulta={{ error: new ErrorApi('servidor', { mensaje: 'El servicio de la biblioteca no está disponible.' }), recargar }} />)

    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent('El servicio tuvo un problema')
    expect(alerta).toHaveTextContent('El servicio de la biblioteca no está disponible.')
    expect(alerta).toHaveTextContent('vuelve a intentarlo en unos segundos')
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(recargar).toHaveBeenCalledTimes(1)
  })

  test('vacío: título, detalle y la acción sugerida', () => {
    render(
      <MensajeEstado vacio textoVacio={VACIO}>
        <button type="button">Ver todos los géneros</button>
      </MensajeEstado>,
    )

    expect(screen.getByText(VACIO.titulo)).toBeInTheDocument()
    expect(screen.getByText(VACIO.detalle)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver todos los géneros' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('MensajeEstado · reglas', () => {
  test('un libro inexistente no ofrece Reintentar, solo las alternativas que recibe', () => {
    render(
      <MensajeEstado consulta={{ error: new ErrorApi('no-encontrado'), recargar: jest.fn() }}>
        <a href="/libros">Ver el catálogo</a>
      </MensajeEstado>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('No encontramos lo que buscas')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver el catálogo' })).toBeInTheDocument()
  })

  test('sin recargar no muestra Reintentar aunque el error lo permita', () => {
    render(<MensajeEstado consulta={{ error: new ErrorApi('red') }} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('un tipo de error desconocido usa los textos de información incompleta', () => {
    render(<MensajeEstado consulta={{ error: Object.assign(new Error('Algo raro'), { tipo: 'otro' }) }} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Recibimos información incompleta')
  })

  test('el error tiene prioridad sobre el estado vacío', () => {
    render(<MensajeEstado consulta={{ error: new ErrorApi('red') }} vacio textoVacio={VACIO} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión')
    expect(screen.queryByText(VACIO.titulo)).not.toBeInTheDocument()
  })

  test('con datos y sin nada pendiente no muestra nada', () => {
    const { container } = render(<MensajeEstado consulta={{ cargando: false, actualizando: false, error: null }} />)
    expect(container).toBeEmptyDOMElement()
  })

  test('el texto de carga por defecto', () => {
    render(<MensajeEstado consulta={{ cargando: true }} />)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando…')
  })
})
