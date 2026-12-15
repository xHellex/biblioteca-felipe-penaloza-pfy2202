// Comandos reutilizables: acciones de una persona en la biblioteca, escritas una sola vez.

/**
 * La vista actual no tiene desplazamiento horizontal: el contenido de la página (scrollWidth)
 * no es más ancho que la ventana visible (clientWidth). Se reintenta hasta que la vista termina de cargar.
 */
Cypress.Commands.add('sinDesplazamientoHorizontal', () => {
  cy.document().its('documentElement').should((html) => {
    expect(html.scrollWidth, `ancho del contenido en ${html.ownerDocument.location.pathname}`).to.be.at.most(html.clientWidth)
  })
})

// Copia propia de los términos técnicos que no deben verse (como los fixtures, no se importa de src/ ni de test/)
const TERMINOS_TECNICOS = /\b(devtools|service ?workers?|bypass|msw|graphql|api|fetch|mocks?|json|https?|status|endpoint|undefined|null|NaN)\b/i

/** El texto del elemento no usa lenguaje técnico. */
Cypress.Commands.add('sinLenguajeTecnico', { prevSubject: true }, (elemento) => {
  expect(elemento.text(), 'texto para la persona').not.to.match(TERMINOS_TECNICOS)
  return elemento
})
