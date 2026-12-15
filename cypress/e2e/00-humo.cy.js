// Prueba de humo: va primero y confirma la configuración (build, vite preview, MSW y Cypress).
describe('humo', () => {
  it('abre la portada de la biblioteca', () => {
    cy.visit('/')
    cy.findByRole('heading', { level: 1, name: 'Lecturas para Todos' }).should('be.visible')
  })
})
