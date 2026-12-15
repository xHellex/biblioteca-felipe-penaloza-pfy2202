// Flujo 1 (RF2): el catálogo por género, como máximo 10 libros con su aviso, las copias, un género vacío y la búsqueda.
describe('catálogo por género', () => {
  it('filtra el catálogo por género y ve como máximo 10 libros, con sus copias', () => {
    cy.fixture('catalogo-fantasia.json').then((catalogo) => {
      cy.visit('/')
      cy.findByRole('link', { name: 'Ver el catálogo' }).click()
      cy.findByText('Elige un género para ver sus libros.').should('be.visible')

      cy.findByRole('combobox', { name: 'Género' }).select(catalogo.opcion)
      cy.location('search').should('equal', `?genero=${catalogo.genero}`)
      cy.findByText(catalogo.aviso).should('be.visible')
      cy.findByText(/como máximo 10 libros por género/).should('be.visible')
      cy.findAllByTestId('tarjeta-libro').should('have.length', catalogo.libros.length).each((tarjeta, indice) => {
        const libro = catalogo.libros[indice]
        cy.wrap(tarjeta).within(() => {
          cy.findByRole('heading', { name: libro.titulo }).should('be.visible')
          cy.findByText(libro.autor).should('be.visible')
          cy.findByText(`ISBN ${libro.isbn}`).should('be.visible')
          cy.findByText(String(libro.anio)).should('be.visible')
          cy.findByText(libro.copias).should('be.visible')
        })
      })
      cy.findByRole('article', { name: catalogo.agotado }).within(() => {
        cy.findByText('Sin copias disponibles').should('be.visible')
      })

      cy.findByRole('searchbox', { name: 'Buscar por título o autor' }).type(catalogo.busqueda.texto)
      cy.findAllByTestId('tarjeta-libro').should('have.length', catalogo.busqueda.resultados)
      cy.findByRole('searchbox', { name: 'Buscar por título o autor' }).clear()
      cy.findByRole('searchbox', { name: 'Buscar por título o autor' }).type('borges')
      cy.findByText('Ningún libro coincide con "borges"').should('be.visible')
      cy.findByRole('button', { name: 'Limpiar la búsqueda' }).click()
      cy.findAllByTestId('tarjeta-libro').should('have.length', catalogo.libros.length)

      cy.findByRole('combobox', { name: 'Género' }).select('Teatro (0 libros)')
      cy.location('search').should('equal', '?genero=teatro')
      cy.findByText('Este género no tiene libros todavía').should('be.visible')
      cy.findAllByTestId('tarjeta-libro').should('have.length', 0)
      cy.findByText(/Mostrando/).should('not.exist')
    })
  })
})
