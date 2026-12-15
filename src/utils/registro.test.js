import { registrarFallo } from './registro.js'

const consolaFalsa = () => ({ warn: jest.fn() })

describe('registrarFallo', () => {
  test('en desarrollo deja el contexto y el error en la consola como aviso', () => {
    const consola = consolaFalsa()
    const error = new Error('El proveedor no responde')

    registrarFallo('recargar el detalle', error, { modo: 'development', consola })

    expect(consola.warn).toHaveBeenCalledTimes(1)
    expect(consola.warn).toHaveBeenCalledWith('[Biblioteca] recargar el detalle', error)
  })

  test('en producción no escribe nada en la consola', () => {
    const consola = consolaFalsa()

    registrarFallo('recargar el detalle', new Error('x'), { modo: 'production', consola })

    expect(consola.warn).not.toHaveBeenCalled()
  })

  test('en las pruebas (modo por defecto del entorno) tampoco escribe', () => {
    const espia = jest.spyOn(console, 'warn')

    registrarFallo('cualquier cosa', new Error('x'))

    expect(espia).not.toHaveBeenCalled()
  })
})
