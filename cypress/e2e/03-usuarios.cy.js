// Flujo 3 (RF1): los usuarios con sus préstamos (título, autor, ISBN y fechas), un atraso y una persona sin préstamos.
describe('préstamos de los usuarios', () => {
  it('revisa los préstamos de un usuario con todos sus campos, filtra los atrasados y ve a alguien sin préstamos', () => {
    cy.fixture('usuario-con-prestamos.json').then((usuario) => {
      cy.visit('/')
      cy.findByRole('link', { name: 'Ver las personas registradas' }).click()
      cy.findByRole('heading', { level: 1, name: 'Personas registradas' }).should('be.visible')
      cy.findAllByTestId('fila-usuario').should('have.length', 12)

      cy.findByRole('link', { name: usuario.nombre }).click()
      cy.location('pathname').should('equal', `/usuarios/${usuario.id}`)
      cy.findByRole('heading', { level: 1, name: usuario.nombre }).should('be.visible')
      cy.findByRole('region', { name: 'Datos de la persona' }).should('contain.text', usuario.tipo)
      cy.findAllByTestId('fila-prestamo').should('have.length', usuario.prestamos.length).each((fila, indice) => {
        const prestamo = usuario.prestamos[indice]
        cy.wrap(fila).within(() => {
          cy.findByRole('link', { name: prestamo.titulo }).should('be.visible')
          for (const texto of [prestamo.autor, prestamo.isbn, prestamo.prestado, prestamo.prevista, prestamo.devuelto, prestamo.estado]) {
            cy.findAllByRole('cell').should('contain.text', texto)
          }
        })
      })

      // Cada opción del filtro dice cuántos préstamos muestra
      cy.findByRole('group', { name: 'Mostrar préstamos' }).findAllByRole('button')
        .then((botones) => [...botones].map((boton) => boton.textContent))
        .should('deep.equal', [usuario.filtro.todos, usuario.filtro.alDia, usuario.filtro.atrasados])
      cy.findByRole('button', { name: usuario.filtro.atrasados }).click()
      cy.findByRole('button', { name: usuario.filtro.atrasados }).should('have.attr', 'aria-pressed', 'true')
      cy.findAllByTestId('fila-prestamo').should('have.length', usuario.atrasados.length)
        .first().should('contain.text', usuario.atrasados[0]).and('contain.text', 'Atrasado')
      // Al día: los préstamos activos dentro del plazo; los atrasados tienen su propia opción
      cy.findByRole('button', { name: usuario.filtro.alDia }).click()
      cy.findAllByTestId('fila-prestamo').should('have.length', usuario.alDia.length)
        .first().should('contain.text', usuario.alDia[0]).and('contain.text', 'Activo')
      cy.findByRole('button', { name: usuario.filtro.todos }).click()
      cy.findAllByTestId('fila-prestamo').should('have.length', usuario.prestamos.length)

      cy.findByRole('link', { name: 'Volver a las personas' }).click()
      cy.findByRole('link', { name: usuario.sinPrestamos }).click()
      cy.findByRole('heading', { level: 1, name: usuario.sinPrestamos }).should('be.visible')
      cy.findByText(`${usuario.sinPrestamos} no tiene préstamos`).should('be.visible')
      cy.findAllByTestId('fila-prestamo').should('have.length', 0)
    })
  })
})
