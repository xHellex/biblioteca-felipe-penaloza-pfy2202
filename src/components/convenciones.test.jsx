import { render } from '@testing-library/react'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { MemoryRouter } from 'react-router'
import { libro, libroConPrestatarios, prestamos, resumen, usuarios } from '../../test/datosComponentes.js'
import { TERMINOS_TECNICOS } from '../../test/lenguaje.js'
import { ErrorApi, MENSAJES } from '../services/mensajes.js'
import EstadoPrestamo from './atoms/EstadoPrestamo.jsx'
import AvisoLimite from './molecules/AvisoLimite.jsx'
import CampoBusqueda from './molecules/CampoBusqueda.jsx'
import FiltroEstado from './molecules/FiltroEstado.jsx'
import MensajeEstado from './molecules/MensajeEstado.jsx'
import SelectorGenero from './molecules/SelectorGenero.jsx'
import CatalogoGenero from './organisms/CatalogoGenero.jsx'
import ListaPrestamos from './organisms/ListaPrestamos.jsx'
import ListaPrestatarios from './organisms/ListaPrestatarios.jsx'
import ListaUsuarios from './organisms/ListaUsuarios.jsx'
import ResumenBiblioteca from './organisms/ResumenBiblioteca.jsx'
import FallaArranque from './templates/FallaArranque.jsx'

/** Todos los textos de una vista: lo que se ve y lo que leen los lectores de pantalla (atributos). */
function textosDe(contenedor) {
  // eslint-disable-next-line testing-library/no-node-access -- solo lectura de aria-label, title, placeholder y alt
  const atributos = [...contenedor.querySelectorAll('[aria-label], [title], [placeholder], [alt]')]
    .flatMap((elemento) => ['aria-label', 'title', 'placeholder', 'alt'].map((nombre) => elemento.getAttribute(nombre)))
    .filter(Boolean)
  return [contenedor.textContent, ...atributos].join(' | ')
}

const conRouter = (ui) => <MemoryRouter>{ui}</MemoryRouter>

// Cada componente en cada uno de sus estados, con sus textos fijos a la vista
const VISTAS = [
  ['los estados de un préstamo', ['activo', 'atrasado', 'devuelto'].map((estado) => <EstadoPrestamo key={estado} estado={estado} />)],
  ['el catálogo con el aviso del límite y vacío', [conRouter(<CatalogoGenero libros={[libro]} total={13} />), conRouter(<CatalogoGenero libros={[]} total={0} />), <AvisoLimite key="a" mostrados={10} total={13} />]],
  ['los controles', [
    <SelectorGenero key="s" generos={[{ id: 'fantasia', nombre: 'Fantasía', totalLibros: 13 }]} generoId={null} onCambiar={jest.fn()} />,
    <CampoBusqueda key="b" valor="" onCambiar={jest.fn()} />,
    <FiltroEstado key="f" estado="todos" onCambiar={jest.fn()} />,
  ]],
  ['las tablas, llenas y vacías', [
    conRouter(<ListaPrestamos prestamos={prestamos} />),
    conRouter(<ListaPrestatarios libro={libroConPrestatarios} />),
    conRouter(<ListaPrestatarios libro={{ ...libroConPrestatarios, copiasPrestadas: 0, copiasDisponibles: 2, prestamosActivos: [] }} />),
    conRouter(<ListaUsuarios usuarios={usuarios} />),
  ]],
  ['el resumen', [<ResumenBiblioteca key="r" resumen={resumen} />]],
  ['MensajeEstado cargando, actualizando y con cada tipo de error', [
    <MensajeEstado key="c" consulta={{ cargando: true }} />,
    <MensajeEstado key="a" consulta={{ actualizando: true }} />,
    ...Object.keys(MENSAJES).map((tipo) => <MensajeEstado key={tipo} consulta={{ error: new ErrorApi(tipo), recargar: jest.fn() }} />),
  ]],
  ['los avisos de arranque', [<FallaArranque key="s" motivo="servicio" />, <FallaArranque key="n" motivo="navegador" />]],
]

describe('convenciones de los componentes', () => {
  test.each(VISTAS)('sin términos técnicos en los textos fijos: %s', (_vista, elementos) => {
    for (const elemento of elementos) {
      const { container, unmount } = render(elemento)
      expect(textosDe(container)).not.toMatch(TERMINOS_TECNICOS)
      unmount()
    }
  })

  test('data-testid solo en las tarjetas y las filas que se repiten', () => {
    const carpeta = path.join(process.cwd(), 'src')
    const componentes = fs.readdirSync(carpeta, { recursive: true }).filter((archivo) => /\.jsx$/.test(archivo) && !/\.test\.jsx$/.test(archivo))
    const usados = componentes.flatMap((archivo) =>
      [...fs.readFileSync(path.join(carpeta, archivo), 'utf8').matchAll(/data-testid="([^"]+)"/g)].map((coincidencia) => coincidencia[1]),
    )

    expect(usados.sort()).toEqual(['fila-prestamo', 'fila-prestatario', 'fila-usuario', 'tarjeta-libro'])
  })

  test('cada campo de formulario (input, select, textarea) tiene name', () => {
    const carpeta = path.join(process.cwd(), 'src')
    const componentes = fs.readdirSync(carpeta, { recursive: true }).filter((archivo) => /\.jsx$/.test(archivo) && !/\.test\.jsx$/.test(archivo))
    // La etiqueta llega hasta el primer ">" que no es parte de una función flecha ("=>")
    const campos = componentes.flatMap((archivo) =>
      [...fs.readFileSync(path.join(carpeta, archivo), 'utf8').matchAll(/<(?:input|select|textarea)\b(?:=>|[^>])*>/g)].map((coincidencia) => ({ archivo, etiqueta: coincidencia[0] })),
    )

    expect(campos.length).toBeGreaterThan(0)
    expect(campos.filter(({ etiqueta }) => !/\sname="[^"]+"/.test(etiqueta)).map(({ archivo }) => archivo)).toEqual([])
  })
})
