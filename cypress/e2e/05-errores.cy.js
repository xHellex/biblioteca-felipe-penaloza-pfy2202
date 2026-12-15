// Flujo 5 (robustez): los errores en modo demostración con Reintentar, el error de GraphQL aislado y lo inexistente.
describe('errores y páginas inexistentes', () => {
  it('se recupera de un error con Reintentar y orienta ante lo que no existe', () => {
    cy.visit('/libros?simular=servidor')
    cy.findByText(/Modo demostración: se simula el servicio caído/).should('be.visible')
    cy.findByRole('alert').should('contain.text', 'El servicio tuvo un problema').sinLenguajeTecnico()
    // Reintentar vuelve a pedir: mientras espera se ve el aviso de carga, y el modo demostración vuelve a fallar
    cy.findByRole('button', { name: 'Reintentar' }).click()
    cy.findByText('Cargando géneros…').should('be.visible')
    cy.findByRole('alert').should('contain.text', 'El servicio tuvo un problema')

    // Al salir del modo demostración, la misma vista funciona
    cy.findByRole('link', { name: 'Salir del modo demostración' }).click()
    cy.location('search').should('equal', '')
    cy.findByRole('alert').should('not.exist')
    cy.findByRole('combobox', { name: 'Género' }).should('be.visible')

    // GraphQL sin servicio: el libro se ve y el error queda solo en "Quién tiene el libro"
    cy.visit('/libros/el-hobbit?simular=graphql')
    cy.findByRole('heading', { level: 1, name: 'El hobbit' }).should('be.visible')
    cy.findByRole('region', { name: 'Datos del libro' }).should('contain.text', 'J. R. R. Tolkien')
    cy.findByRole('region', { name: 'Quién tiene el libro' }).findByRole('alert').sinLenguajeTecnico()
    cy.findAllByRole('alert').should('have.length', 1)

    // Un libro que no existe: sin Reintentar (no se arregla reintentando) y con una salida
    cy.visit('/libros/no-existe')
    cy.findByRole('alert').should('contain.text', 'No encontramos lo que buscas').sinLenguajeTecnico()
    cy.findByRole('button', { name: 'Reintentar' }).should('not.exist')
    cy.findByRole('region', { name: 'Quién tiene el libro' }).should('not.exist')
    cy.findByRole('link', { name: 'Ver el catálogo' }).should('have.attr', 'href', '/libros')

    // Una ruta que no existe
    cy.visit('/una-ruta-que-no-existe')
    cy.findByRole('heading', { level: 1, name: 'Página no encontrada' }).should('be.visible')
    cy.findByRole('link', { name: 'Ir al inicio' }).click()
    cy.findByRole('heading', { level: 1, name: 'Lecturas para Todos' }).should('be.visible')
  })
})
