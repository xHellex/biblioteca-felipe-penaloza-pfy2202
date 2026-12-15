import { resolverBaseApi, rutaBaseRouter, urlApi } from './urlApi.js'

describe('resolverBaseApi', () => {
  test('con la ruta base "/" la API cuelga de la raíz del sitio', () => {
    expect(resolverBaseApi('/', 'http://localhost:5173')).toBe('http://localhost:5173/')
  })

  test('con la ruta base de GitHub Pages la API cuelga de la subruta del repositorio', () => {
    expect(resolverBaseApi('/biblioteca-felipe-penaloza-pfy2202/', 'https://xhellex.github.io'))
      .toBe('https://xhellex.github.io/biblioteca-felipe-penaloza-pfy2202/')
  })

  test('agrega la barra final si la ruta base no la trae, para no perder la subruta', () => {
    expect(resolverBaseApi('/biblioteca-felipe-penaloza-pfy2202', 'https://xhellex.github.io'))
      .toBe('https://xhellex.github.io/biblioteca-felipe-penaloza-pfy2202/')
  })
})

describe('urlApi', () => {
  test('arma la URL del recurso bajo la base y omite los parámetros vacíos', () => {
    const base = 'https://xhellex.github.io/biblioteca/'

    expect(urlApi('api/libros', { genero: 'fantasia', simular: undefined, texto: '' }, base))
      .toBe('https://xhellex.github.io/biblioteca/api/libros?genero=fantasia')
  })

  test('sin base explícita usa la del sitio en el que corre (en las pruebas, http://localhost/)', () => {
    expect(urlApi('api/libros')).toBe('http://localhost/api/libros')
  })
})

describe('rutaBaseRouter', () => {
  test('el basename del router es la ruta base sin la barra final, o "/" en la raíz', () => {
    expect(rutaBaseRouter('/')).toBe('/')
    expect(rutaBaseRouter('/biblioteca-felipe-penaloza-pfy2202/')).toBe('/biblioteca-felipe-penaloza-pfy2202')
  })
})
