/*
 * Cobertura de código de las pruebas E2E. El build instrumentado (npm run build:e2e) deja los contadores
 * de istanbul en window.__coverage__. Se guarda el de cada página que carga la app (también después de
 * cy.visit o cy.reload, que crean una página nueva con sus contadores en cero) y, al terminar cada prueba,
 * se envía a la tarea juntarCobertura (cypress.config.js), que los suma en .nyc_output/out.json.
 * Con el build normal (npm run e2e) no hay window.__coverage__ y esto no hace nada.
 */
const coberturasPendientes = []

Cypress.on('window:load', (ventana) => {
  if (ventana.__coverage__) coberturasPendientes.push(ventana.__coverage__)
})

afterEach(() => {
  const coberturas = coberturasPendientes.splice(0)
  for (const cobertura of coberturas) cy.task('juntarCobertura', JSON.stringify(cobertura), { log: false })
})
