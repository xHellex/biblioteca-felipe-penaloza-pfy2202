import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import EstadoPrestamo from './atoms/EstadoPrestamo.jsx'
import Fecha from './atoms/Fecha.jsx'
import AvisoLimite from './molecules/AvisoLimite.jsx'
import CampoBusqueda from './molecules/CampoBusqueda.jsx'
import FiltroEstado from './molecules/FiltroEstado.jsx'
import SelectorGenero from './molecules/SelectorGenero.jsx'
import TarjetaLibro from './molecules/TarjetaLibro.jsx'
import CatalogoGenero, { EsqueletoCatalogo } from './organisms/CatalogoGenero.jsx'
import ListaPrestamos from './organisms/ListaPrestamos.jsx'
import ListaPrestatarios from './organisms/ListaPrestatarios.jsx'
import ListaUsuarios from './organisms/ListaUsuarios.jsx'
import ResumenBiblioteca from './organisms/ResumenBiblioteca.jsx'
import { EsqueletoTabla } from './molecules/Tabla.jsx'
import { libro, libroConPrestatarios, prestamos, resumen, usuarios } from '../../test/datosComponentes.js'

const conRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('átomos', () => {
  test.each([['activo', 'Activo'], ['atrasado', 'Atrasado'], ['devuelto', 'Devuelto']])('el estado %s se lee como texto ("%s"), no solo por el color', (estado, texto) => {
    const { container } = render(<EstadoPrestamo estado={estado} />)

    expect(screen.getByText(texto)).toBeVisible()
    // El ícono acompaña al texto y no se lee aparte
    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- solo se revisa el ícono decorativo
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  test('cada estado tiene un texto distinto', () => {
    const textos = ['activo', 'atrasado', 'devuelto'].map((estado) => render(<EstadoPrestamo estado={estado} />).container.textContent)
    expect(new Set(textos).size).toBe(3)
  })

  test('Fecha muestra el día en formato chileno y conserva la fecha ISO en <time>', () => {
    render(<Fecha valor="2030-12-11" />)

    expect(screen.getByText('11-12-2030')).toHaveAttribute('datetime', '2030-12-11')
  })
})

describe('TarjetaLibro', () => {
  test('muestra título (enlace al detalle), autor, ISBN, año y las copias como "2 de 5 disponibles"', () => {
    conRouter(<TarjetaLibro libro={libro} />)
    const tarjeta = screen.getByRole('article', { name: 'El hobbit' })

    expect(within(tarjeta).getByRole('link', { name: 'El hobbit' })).toHaveAttribute('href', '/libros/el-hobbit')
    expect(tarjeta).toHaveTextContent('J. R. R. Tolkien')
    expect(tarjeta).toHaveTextContent('ISBN 9789560000019')
    expect(tarjeta).toHaveTextContent('1937')
    expect(within(tarjeta).getByText('2 de 5 disponibles')).toBeVisible()
    expect(tarjeta).toHaveTextContent('3 prestadas')
  })

  test('sin copias disponibles lo dice con texto', () => {
    conRouter(<TarjetaLibro libro={{ ...libro, copiasPrestadas: 5, copiasDisponibles: 0 }} />)

    expect(screen.getByText('0 de 5 disponibles')).toBeVisible()
    expect(screen.getByText('Sin copias disponibles')).toBeVisible()
  })

  test('una copia prestada se escribe en singular', () => {
    conRouter(<TarjetaLibro libro={{ ...libro, copiasTotales: 1, copiasPrestadas: 1, copiasDisponibles: 0 }} />)

    expect(screen.getByRole('article')).toHaveTextContent('1 prestada')
  })
})

describe('controles', () => {
  const generos = [{ id: 'fantasia', nombre: 'Fantasía', totalLibros: 13 }, { id: 'teatro', nombre: 'Teatro', totalLibros: 0 }]

  test('SelectorGenero: una lista con etiqueta, el género elegido y cuántos libros tiene cada uno', async () => {
    const onCambiar = jest.fn()
    render(<SelectorGenero generos={generos} generoId="fantasia" onCambiar={onCambiar} />)
    const selector = screen.getByRole('combobox', { name: 'Género' })

    expect(selector).toHaveValue('fantasia')
    expect(screen.getByRole('option', { name: 'Teatro (0 libros)' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Fantasía (13 libros)' })).toBeInTheDocument()

    await userEvent.setup().selectOptions(selector, 'teatro')
    expect(onCambiar).toHaveBeenCalledWith('teatro')
  })

  test('SelectorGenero sin género elegido muestra "Elige un género", y volver a él entrega null', async () => {
    const onCambiar = jest.fn()
    render(<SelectorGenero generos={generos} generoId={null} onCambiar={onCambiar} />)

    expect(screen.getByRole('combobox', { name: 'Género' })).toHaveDisplayValue('Elige un género')
    await userEvent.setup().selectOptions(screen.getByRole('combobox'), '')
    expect(onCambiar).toHaveBeenLastCalledWith(null)
  })

  test('CampoBusqueda: un cuadro de búsqueda con etiqueta que entrega lo escrito', async () => {
    const onCambiar = jest.fn()
    render(<CampoBusqueda valor="" onCambiar={onCambiar} />)

    await userEvent.setup().type(screen.getByRole('searchbox', { name: 'Buscar por título o autor' }), 'n')
    expect(onCambiar).toHaveBeenCalledWith('n')
  })

  test('los campos del catálogo tienen name (Chrome avisa en Issues si un campo no tiene id ni name)', () => {
    render(<><SelectorGenero generos={generos} generoId={null} onCambiar={jest.fn()} /><CampoBusqueda valor="" onCambiar={jest.fn()} /></>)

    expect(screen.getByRole('combobox', { name: 'Género' })).toHaveAttribute('name', 'genero')
    expect(screen.getByRole('searchbox', { name: 'Buscar por título o autor' })).toHaveAttribute('name', 'busqueda')
  })

  test('FiltroEstado: tres botones con el elegido marcado (aria-pressed): Todos, Al día y Atrasados', async () => {
    const onCambiar = jest.fn()
    render(<FiltroEstado estado="todos" onCambiar={onCambiar} />)
    const grupo = screen.getByRole('group', { name: 'Mostrar préstamos' })

    expect(within(grupo).getAllByRole('button').map((boton) => boton.textContent)).toEqual(['Todos', 'Al día', 'Atrasados'])
    expect(within(grupo).getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(grupo).getByRole('button', { name: 'Al día' })).toHaveAttribute('aria-pressed', 'false')
    await userEvent.setup().click(within(grupo).getByRole('button', { name: 'Al día' }))
    expect(onCambiar).toHaveBeenCalledWith('alDia')
    await userEvent.setup().click(within(grupo).getByRole('button', { name: 'Atrasados' }))
    expect(onCambiar).toHaveBeenCalledWith('atrasados')
  })

  test('FiltroEstado con conteos: cada opción dice cuántos préstamos muestra', () => {
    render(<FiltroEstado estado="alDia" conteos={{ todos: 4, alDia: 1, atrasados: 1 }} onCambiar={jest.fn()} />)
    const grupo = screen.getByRole('group', { name: 'Mostrar préstamos' })

    expect(within(grupo).getAllByRole('button').map((boton) => boton.textContent)).toEqual(['Todos (4)', 'Al día (1)', 'Atrasados (1)'])
    expect(within(grupo).getByRole('button', { name: 'Al día (1)' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('AvisoLimite', () => {
  test('cuando el género tiene más de 10 libros avisa cuántos se muestran', () => {
    render(<AvisoLimite mostrados={10} total={13} />)

    expect(screen.getByText(/Mostrando 10 de 13 libros/)).toBeVisible()
    expect(screen.getByText(/como máximo 10 libros por género/)).toBeVisible()
  })

  test('si se muestran todos, no avisa nada', () => {
    const { container } = render(<AvisoLimite mostrados={6} total={6} />)

    expect(container).toBeEmptyDOMElement()
  })
})

describe('CatalogoGenero', () => {
  test('una tarjeta por libro, en una lista, con el aviso del límite', () => {
    const libros = Array.from({ length: 10 }, (_, i) => ({ ...libro, id: `libro-${i}`, titulo: `Libro ${i}` }))
    conRouter(<CatalogoGenero libros={libros} total={13} />)

    expect(within(screen.getByRole('list', { name: 'Libros' })).getAllByTestId('tarjeta-libro')).toHaveLength(10)
    expect(screen.getByText(/Mostrando 10 de 13 libros/)).toBeVisible()
  })

  test('un género sin libros muestra el estado vacío', () => {
    conRouter(<CatalogoGenero libros={[]} total={0} />)

    expect(screen.getByText('Este género no tiene libros todavía')).toBeVisible()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  test('el esqueleto reserva el lugar de las tarjetas, oculto para los lectores de pantalla', () => {
    const { container } = render(<EsqueletoCatalogo />)

    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- el esqueleto no tiene roles
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0)
    expect(container).toHaveTextContent('')
  })
})

describe('tablas que en móvil pasan a tarjetas', () => {
  test('ListaPrestamos: título, autor, ISBN, fechas y estado de cada préstamo, con los encabezados de la tabla', () => {
    conRouter(<ListaPrestamos prestamos={prestamos} />)
    const tabla = screen.getByRole('table', { name: 'Préstamos' })
    const filas = within(tabla).getAllByTestId('fila-prestamo')

    expect(within(tabla).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Libro', 'ISBN', 'Prestado', 'Devolución prevista', 'Fecha de devolución', 'Estado'])
    expect(filas).toHaveLength(3)
    expect(within(filas[0]).getByRole('link', { name: 'Tala' })).toHaveAttribute('href', '/libros/tala')
    expect(filas[0]).toHaveTextContent('Gabriela Mistral')
    expect(filas[0]).toHaveTextContent('9789560000347')
    expect(filas[0]).toHaveTextContent('01-12-2030')
    expect(filas[0]).toHaveTextContent('15-12-2030')
    expect(within(filas[0]).getByText('Activo')).toBeVisible()
    expect(within(filas[1]).getByText('Atrasado')).toBeVisible()
    expect(filas[2]).toHaveTextContent('20-10-2030')
    expect(within(filas[2]).getByText('Devuelto')).toBeVisible()
  })

  test('los roles de la tabla son explícitos: el CSS cambia su display en móvil y algunos navegadores (Safari) dejan de exponerla como tabla', () => {
    conRouter(<ListaPrestamos prestamos={prestamos} />)
    const tabla = screen.getByRole('table', { name: 'Préstamos' })

    // Jsdom deduce los roles de las etiquetas: se revisa el atributo, que es lo que conserva la tabla en esos navegadores
    expect(tabla).toHaveAttribute('role', 'table')
    for (const grupo of within(tabla).getAllByRole('rowgroup')) expect(grupo).toHaveAttribute('role', 'rowgroup')
    expect(within(tabla).getAllByRole('rowgroup')).toHaveLength(2)
    for (const fila of within(tabla).getAllByRole('row')) expect(fila).toHaveAttribute('role', 'row')
    for (const encabezado of within(tabla).getAllByRole('columnheader')) expect(encabezado).toHaveAttribute('role', 'columnheader')
    for (const celda of within(tabla).getAllByRole('cell')) expect(celda).toHaveAttribute('role', 'cell')
    expect(within(tabla).getAllByRole('cell')).toHaveLength(18)
  })

  test('en cada celda, la etiqueta para móvil (la tarjeta) no se lee dos veces', () => {
    conRouter(<ListaPrestamos prestamos={prestamos} />)
    const [primeraCelda] = within(screen.getAllByTestId('fila-prestamo')[0]).getAllByRole('cell')

    // eslint-disable-next-line testing-library/no-node-access -- la etiqueta es un span decorativo
    expect(primeraCelda.querySelector('[aria-hidden="true"]')).toHaveTextContent('Libro')
  })

  test('ListaPrestamos sin préstamos muestra el texto vacío recibido', () => {
    conRouter(<ListaPrestamos prestamos={[]} textoVacio={{ titulo: 'Ignacio no tiene préstamos', detalle: 'Cuando pida un libro aparecerá aquí.' }} />)

    expect(screen.getByText('Ignacio no tiene préstamos')).toBeVisible()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  test('ListaPrestatarios: las copias y quién tiene cada una, con su tipo, fechas y estado', () => {
    conRouter(<ListaPrestatarios libro={libroConPrestatarios} />)
    const filas = screen.getAllByTestId('fila-prestatario')

    expect(screen.getByText('0 de 2 disponibles')).toBeVisible()
    expect(filas).toHaveLength(2)
    expect(within(filas[0]).getByRole('link', { name: 'María José Fuentes' })).toHaveAttribute('href', '/usuarios/u-01')
    expect(filas[0]).toHaveTextContent('Estudiante')
    expect(filas[0]).toHaveTextContent('05-12-2030')
    expect(within(filas[0]).getByText('Atrasado')).toBeVisible()
    expect(filas[1]).toHaveTextContent('Docente')
  })

  test('ListaPrestatarios sin préstamos: todas las copias están en la biblioteca', () => {
    conRouter(<ListaPrestatarios libro={{ ...libroConPrestatarios, copiasPrestadas: 0, copiasDisponibles: 2, prestamosActivos: [] }} />)

    expect(screen.getByText('2 de 2 disponibles')).toBeVisible()
    expect(screen.getByText('Nadie tiene este libro ahora')).toBeVisible()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  test('ListaUsuarios: nombre (enlace), tipo, libros sin devolver y atrasados, con "Al día" si no tiene atrasos', () => {
    conRouter(<ListaUsuarios usuarios={usuarios} />)
    const filas = screen.getAllByTestId('fila-usuario')

    expect(within(filas[0]).getByRole('link', { name: 'María José Fuentes' })).toHaveAttribute('href', '/usuarios/u-01')
    expect(filas[0]).toHaveTextContent('Estudiante')
    expect(filas[0]).toHaveTextContent('2 sin devolver')
    expect(within(filas[0]).getByText('1 atrasado')).toBeVisible()
    expect(filas[1]).toHaveTextContent('0 sin devolver')
    expect(within(filas[1]).getByText('Al día')).toBeVisible()
  })

  test('el esqueleto de una tabla no tiene texto ni se lee', () => {
    const { container } = render(<EsqueletoTabla />)

    expect(container).toHaveTextContent('')
  })
})

describe('ResumenBiblioteca', () => {
  test('los totales con su nombre y la fecha de los datos', () => {
    render(<ResumenBiblioteca resumen={resumen} />)
    const terminos = screen.getAllByRole('term').map((dt) => dt.textContent)
    const valores = screen.getAllByRole('definition').map((dd) => dd.textContent)

    expect(Object.fromEntries(terminos.map((termino, i) => [termino, valores[i]]))).toEqual({
      Libros: '40', Copias: '81', Prestadas: '24', Atrasadas: '7', 'Personas registradas': '12',
    })
    expect(screen.getByText(/Datos al/)).toHaveTextContent('Datos al 11-12-2030')
  })
})
