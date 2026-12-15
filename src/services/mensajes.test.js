import { TERMINOS_TECNICOS } from '../../test/lenguaje.js'
import * as registro from '../utils/registro.js'
import { ErrorApi, MENSAJES, permiteReintento, registrarErrorApi } from './mensajes.js'

const TIPOS = Object.keys(MENSAJES)

describe('tabla de mensajes', () => {
  test('tiene un mensaje para cada tipo de error del cliente', () => {
    expect(TIPOS.sort()).toEqual(['no-encontrado', 'red', 'respuesta', 'servidor', 'sin-servicio'])
  })

  test.each(TIPOS)('"%s": lo que ve la persona no tiene términos técnicos', (tipo) => {
    const { titulo, detalle, sugerencia } = MENSAJES[tipo]

    for (const texto of [titulo, detalle, sugerencia]) {
      expect(texto).toEqual(expect.any(String))
      expect(texto).not.toMatch(TERMINOS_TECNICOS)
    }
  })

  test.each(TIPOS)('"%s": tiene una ayuda técnica aparte, solo para el registro', (tipo) => {
    expect(MENSAJES[tipo].ayudaTecnica).toEqual(expect.stringMatching(/\S/))
  })
})

describe('permiteReintento', () => {
  test('solo los errores de red y de servidor se arreglan reintentando', () => {
    const conReintento = TIPOS.filter((tipo) => permiteReintento(new ErrorApi(tipo)))

    expect(conReintento.sort()).toEqual(['red', 'servidor'])
  })
})

describe('ErrorApi', () => {
  test('usa el detalle del tipo si el servidor no mandó un mensaje', () => {
    expect(new ErrorApi('servidor').message).toBe(MENSAJES.servidor.detalle)
    expect(new ErrorApi('servidor', { mensaje: 'Estamos en mantención.' }).message).toBe('Estamos en mantención.')
  })

  test('guarda el tipo, el código HTTP y la causa original', () => {
    const causa = new TypeError('Failed to fetch')
    const error = new ErrorApi('red', { status: 0, causa })

    expect(error).toMatchObject({ name: 'ErrorApi', tipo: 'red', status: 0, cause: causa })
  })
})

describe('registrarErrorApi', () => {
  test('registra el fallo con su ayuda técnica, que nunca se muestra en pantalla', () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    const error = new ErrorApi('sin-servicio')

    registrarErrorApi('cargar los libros', error)

    expect(espia).toHaveBeenCalledWith(`cargar los libros: ${MENSAJES['sin-servicio'].ayudaTecnica}`, error)
  })

  test('un error que no es de la API se registra solo con su contexto', () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    const error = new Error('inesperado')

    registrarErrorApi('cargar los libros', error)

    expect(espia).toHaveBeenCalledWith('cargar los libros', error)
  })
})
