// Flujo 6 (Tailwind responsivo): las 5 vistas en un teléfono, sin desplazamiento horizontal y con las tablas como tarjetas.
describe('en pantalla móvil', () => {
  beforeEach(() => {
    cy.viewport('iphone-x')
  })

  it('usa el sistema en un teléfono: menú usable, catálogo en una columna y tablas como tarjetas', () => {
    cy.visit('/')
    cy.findByRole('region', { name: 'La biblioteca hoy' }).should('be.visible')
    cy.sinDesplazamientoHorizontal()
    // El menú se puede tocar: cada enlace mide al menos 44 px de alto
    cy.findByRole('navigation', { name: 'Principal' }).findAllByRole('link').should('have.length', 3).each((enlace) => {
      expect(enlace[0].getBoundingClientRect().height).to.be.at.least(44)
    })

    cy.findByRole('navigation', { name: 'Principal' }).findByRole('link', { name: 'Catálogo' }).click()
    cy.findByRole('combobox', { name: 'Género' }).select('Fantasía (13 libros)')
    cy.findAllByTestId('tarjeta-libro').should('have.length', 10)
    // Una columna: las dos primeras tarjetas empiezan en el mismo borde izquierdo, una debajo de la otra
    cy.findAllByTestId('tarjeta-libro').then((tarjetas) => {
      const [primera, segunda] = [tarjetas[0].getBoundingClientRect(), tarjetas[1].getBoundingClientRect()]
      expect(segunda.left).to.equal(primera.left)
      expect(segunda.top).to.be.greaterThan(primera.bottom)
    })
    cy.sinDesplazamientoHorizontal()

    cy.findByRole('link', { name: 'El hobbit' }).click()
    cy.findAllByTestId('fila-prestatario').should('have.length', 2)
    // La tabla como tarjetas: cada celda muestra su etiqueta
    cy.findAllByTestId('fila-prestatario').first().contains('span', 'Devolución prevista').should('be.visible')
    cy.sinDesplazamientoHorizontal()

    cy.findByRole('navigation', { name: 'Principal' }).findByRole('link', { name: 'Personas' }).click()
    cy.findAllByTestId('fila-usuario').should('have.length', 12)
    cy.sinDesplazamientoHorizontal()

    cy.findByRole('link', { name: 'María José Fuentes' }).click()
    cy.findAllByTestId('fila-prestamo').should('have.length', 4)
    cy.findAllByTestId('fila-prestamo').first().contains('span', 'Fecha de devolución').should('be.visible')
    cy.findByRole('button', { name: 'Atrasados (1)' }).click()
    cy.findAllByTestId('fila-prestamo').should('have.length', 1)
    cy.sinDesplazamientoHorizontal()
  })
})
