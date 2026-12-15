// Prueba de humo: va primero y confirma la configuración (build, vite preview, MSW, reloj y Cypress).
describe('humo', () => {
  it('abre la portada de la biblioteca', () => {
    cy.visit('/')
    cy.findByRole('heading', { level: 1, name: 'Lecturas para Todos' }).should('be.visible')
  })

  it('la app y la API simulada viven el día fijado con cy.clock, no el de hoy', () => {
    cy.fixture('reloj.json').then(({ hoy }) => {
      cy.visit('/')
      cy.findByRole('heading', { level: 1, name: 'Lecturas para Todos' })
      cy.window().then((ventana) => ventana.fetch('api/resumen').then((respuesta) => respuesta.json()))
        .its('fecha').should('equal', hoy)
    })
  })
})
