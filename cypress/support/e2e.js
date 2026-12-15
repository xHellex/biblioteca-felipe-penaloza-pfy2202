// Se carga antes de cada archivo de pruebas E2E.
// Agrega cy.findByRole, cy.findByLabelText, cy.findByText…: se busca igual que en las pruebas de RTL.
import '@testing-library/cypress/add-commands'
// Eventos reales del navegador (cy.realPress, cy.realClick…) por el protocolo de Chrome, no simulados
import 'cypress-real-events'
import './comandos.js'
import './cobertura.js'

/*
 * La consola sin errores, verificada en todos los flujos: se espía console.error en cada página que
 * carga la app (también después de cy.reload) y, al terminar cada prueba, falla si la app lo llamó.
 * console.warn no cuenta: en el modo demostración la app registra ahí las fallas simuladas, a propósito.
 * Si falla, Cypress marca la prueba y salta las que quedan en ese archivo.
 */
const espiasDeErrores = []

Cypress.on('window:before:load', (ventana) => {
  espiasDeErrores.push(cy.spy(ventana.console, 'error').log(false))
})

afterEach(() => {
  const errores = espiasDeErrores.flatMap((espia) => espia.getCalls().map((llamada) => llamada.args.map(String).join(' ')))
  espiasDeErrores.length = 0
  expect(errores, 'llamadas de la app a console.error').to.deep.equal([])
})

/*
 * El mismo día que en Jest (src/mocks/node.js): 11-12-2030 al mediodía en Chile. Así las fechas de los
 * préstamos (que el mock calcula desde "hoy") y los atrasos que se ven no dependen del día en que se corra.
 * Solo se fija Date: los temporizadores siguen reales para MSW, RTK Query y Apollo. Se aplica antes de
 * cada cy.visit (cy.clock queda instalado para las páginas que se carguen después en la prueba).
 */
beforeEach(() => {
  cy.fixture('reloj.json').then(({ ahora }) => cy.clock(Date.parse(ahora), ['Date']))
})
