// Flujo 2 (RF2): el detalle de un libro, sus copias y quién lo tiene prestado; un libro agotado.
describe('detalle de un libro', () => {
  it('revisa las copias de un libro agotado y quién lo tiene prestado', () => {
    cy.fixture('libro-agotado.json').then((libro) => {
      cy.visit(`/libros?genero=${libro.genero}`)
      cy.findByRole('article', { name: libro.titulo }).within(() => {
        cy.findByText(libro.copias).should('be.visible')
        cy.findByText('Sin copias disponibles').should('be.visible')
        cy.findByRole('link', { name: libro.titulo }).click()
      })

      cy.findByRole('heading', { level: 1, name: libro.titulo }).should('be.visible')
      cy.location('pathname').should('equal', `/libros/${libro.id}`)
      cy.findByRole('region', { name: 'Datos del libro' }).findByText(libro.nombreGenero).should('be.visible')
      cy.findByRole('region', { name: 'Quién tiene el libro' }).within(() => {
        cy.findByText(libro.copias).should('be.visible')
        cy.findAllByTestId('fila-prestatario').should('have.length', libro.prestatarios.length).each((fila, indice) => {
          const prestatario = libro.prestatarios[indice]
          cy.wrap(fila).within(() => {
            cy.findByRole('link', { name: prestatario.nombre }).should('be.visible')
            for (const texto of [prestatario.tipo, prestatario.prestado, prestatario.prevista, prestatario.estado]) {
              cy.findAllByRole('cell').should('contain.text', texto)
            }
          })
        })
        // En escritorio, el encabezado de la columna nombra cada dato; la etiqueta de móvil no se ve
        cy.findByRole('columnheader', { name: 'Persona' }).should('be.visible')
        cy.findAllByTestId('fila-prestatario').first().contains('span', 'Persona').should('not.be.visible')
      })

      cy.findByRole('link', { name: libro.prestatarios[0].nombre }).click()
      cy.findByRole('heading', { level: 1, name: libro.prestatarios[0].nombre }).should('be.visible')
      cy.findAllByTestId('fila-prestamo').should('have.length.at.least', 1)
    })
  })
})
