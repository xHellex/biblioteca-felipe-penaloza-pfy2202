// Flujo 4 (Redux y React Router): el género elegido se conserva al navegar, al recargar y al volver al catálogo.
describe('estado conservado entre vistas', () => {
  it('navega y recarga sin perder el género, también con "Volver al catálogo" después de recargar un libro', () => {
    cy.visit('/libros')
    cy.findByRole('combobox', { name: 'Género' }).select('Poesía (6 libros)')
    cy.location('search').should('equal', '?genero=poesia')
    cy.findAllByTestId('tarjeta-libro').should('have.length', 6)

    // A otra vista y de vuelta por el menú: el género sale de Redux
    cy.findByRole('navigation', { name: 'Principal' }).findByRole('link', { name: 'Personas' }).click()
    cy.findByRole('heading', { level: 1, name: 'Personas registradas' }).should('be.visible')
    cy.findByRole('navigation', { name: 'Principal' }).findByRole('link', { name: 'Catálogo' }).click()
    cy.location('search').should('equal', '?genero=poesia')
    cy.findAllByTestId('tarjeta-libro').should('have.length', 6)

    // Recargar el catálogo: Redux empieza vacío y el género vuelve desde la URL
    cy.reload()
    cy.findByRole('combobox', { name: 'Género' }).should('have.value', 'poesia')
    cy.findAllByTestId('tarjeta-libro').should('have.length', 6)

    // Recargar un libro: "Volver al catálogo" lleva a su género, con el que trae el propio libro
    cy.findByRole('link', { name: 'Altazor' }).click()
    cy.findByRole('heading', { level: 1, name: 'Altazor' }).should('be.visible')
    cy.reload()
    cy.findByRole('heading', { level: 1, name: 'Altazor' }).should('be.visible')
    cy.findByRole('region', { name: 'Datos del libro' }).findByText('Poesía').should('be.visible')
    cy.findByRole('link', { name: 'Volver al catálogo' }).click()
    cy.location('search').should('equal', '?genero=poesia')
    cy.findByRole('combobox', { name: 'Género' }).should('have.value', 'poesia')
    cy.findAllByTestId('tarjeta-libro').should('have.length', 6)

    // Atrás y adelante del navegador
    cy.go('back')
    cy.findByRole('heading', { level: 1, name: 'Altazor' }).should('be.visible')
    cy.go('forward')
    cy.findByRole('combobox', { name: 'Género' }).should('have.value', 'poesia')
  })
})
