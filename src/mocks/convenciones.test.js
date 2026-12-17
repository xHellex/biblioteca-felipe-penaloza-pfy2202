import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const carpeta = path.join(process.cwd(), 'src/mocks/handlers')
// Los handlers de cada API; index.js no cuenta porque su trabajo es justamente juntarlos
const handlers = fs.readdirSync(carpeta).filter((archivo) => /\.js$/.test(archivo) && !/\.test\.js$/.test(archivo) && archivo !== 'index.js')
const fuente = (archivo) => fs.readFileSync(path.join(carpeta, archivo), 'utf8')

describe('convenciones de los handlers de la API simulada (feedback de S8, punto 3)', () => {
  test('hay handlers que revisar (REST y GraphQL)', () => {
    expect(handlers).toEqual(expect.arrayContaining(['rest.js', 'graphql.js']))
  })

  test.each(handlers)('%s no importa otro handler: lo compartido vive fuera de handlers/', (archivo) => {
    const importsVecinos = [...fuente(archivo).matchAll(/from '\.\/([^']+)'/g)].map((coincidencia) => coincidencia[1])
    expect(importsVecinos).toEqual([])
  })

  test.each(handlers)('%s toma la demora del módulo compartido mocks/demora.js', (archivo) => {
    expect(fuente(archivo)).toMatch(/import \{ DEMORA \} from '\.\.\/demora\.js'/)
  })
})
