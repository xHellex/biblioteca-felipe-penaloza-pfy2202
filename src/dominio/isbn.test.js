import { esIsbn13 } from './isbn.js'

describe('esIsbn13: 13 dígitos, prefijo 978 o 979 y dígito verificador correcto', () => {
  test.each([
    ['978-0-306-40615-7', '9780306406157'],
    ['978-84-376-0494-7', '9788437604947'],
    ['979-10-90636-07-1', '9791090636071'],
  ])('%s es válido', (_conGuiones, isbn) => {
    expect(esIsbn13(isbn)).toBe(true)
  })

  test.each([
    ['por el dígito verificador', '9780306406158'],
    ['por un dígito cambiado en el medio', '9780316406157'],
    ['por largo: 12 dígitos', '978030640615'],
    ['por largo: 14 dígitos', '97803064061570'],
    ['por largo: un ISBN-10', '0306406152'],
    ['con un prefijo distinto de 978 y 979 (el verificador cuadra)', '9770000000003'],
    ['con una letra', '97803064061X7'],
    ['con guiones (los datos guardan solo los dígitos)', '978-0-306-40615-7'],
    ['vacío', ''],
    ['como número', 9780306406157],
    ['null', null],
  ])('es inválido %s', (_caso, isbn) => {
    expect(esIsbn13(isbn)).toBe(false)
  })
})
