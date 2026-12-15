import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import pluginCypress from 'eslint-plugin-cypress'
import jestDom from 'eslint-plugin-jest-dom'
import testingLibrary from 'eslint-plugin-testing-library'
import sonarjs from 'eslint-plugin-sonarjs'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // El archivo mockServiceWorker.js lo genera `npx msw init`: no se edita ni se revisa
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js', 'cypress/screenshots', 'cypress/videos']),
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // Reglas propias del proyecto (IL8 de la guía y feedback de S7). Cada una dice qué previene.
    files: ['**/*.{js,jsx,mjs}'],
    plugins: { sonarjs },
    rules: {
      // Sin catch ni funciones vacías: un fallo esperado se registra con registrarFallo, no se silencia
      'no-empty': ['error', { allowEmptyCatch: false }],
      'no-empty-function': 'error',
      // No reasignar parámetros ni sus propiedades (por ejemplo, los parámetros de la URL recibidos)
      'no-param-reassign': ['error', { props: true }],
      // Nada de HTML armado a mano: el contenido se muestra con componentes de React
      'no-restricted-properties': [
        'error',
        { property: 'innerHTML', message: 'Usa un componente de React o textContent, no innerHTML.' },
        { property: 'outerHTML', message: 'Usa un componente de React, no outerHTML.' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'No insertes HTML sin escapar: arma el contenido con componentes de React.',
        },
        {
          // Tailwind en todo el sitio: los estilos van como clases, nunca en línea
          selector: "JSXAttribute[name.name='style']",
          message: 'Usa clases de Tailwind, no style= en línea.',
        },
      ],
      // Un console.log olvidado es ruido; los avisos (warn) y errores (error) sí se permiten
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      // La regla de ejemplo de la guía: los comentarios empiezan con mayúscula (salvo código comentado)
      'capitalized-comments': ['warn', 'always', { ignoreConsecutiveComments: true, ignorePattern: 'pragma|eslint|istanbul|globals?' }],
      // Funciones idénticas repetidas (como el textoBoton de S7): se extraen a un helper común
      'sonarjs/no-identical-functions': 'error',
    },
  },
  {
    // Configuración (vite, jest, cypress, eslint) y scripts corren en Node
    files: ['*.config.js', 'scripts/**'],
    languageOptions: { globals: globals.node },
  },
  {
    // Pruebas de Jest: describe, test, expect, jest, beforeAll… son globales
    files: ['**/*.test.{js,jsx}', 'test/**'],
    // Calidad de las pruebas: consultas de Testing Library y aserciones de jest-dom bien usadas
    extends: [testingLibrary.configs['flat/react'], jestDom.configs['flat/recommended']],
    languageOptions: { globals: { ...globals.browser, ...globals.jest } },
    // Fast Refresh no corre en las pruebas: las utilidades exportan componentes y funciones juntos
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Pruebas E2E de Cypress: cy, Cypress y las reglas del plugin (sin cy.wait con milisegundos,
    // sin guardar el resultado de cy.*); describe/it/before vienen de Mocha
    files: ['cypress/**/*.js'],
    extends: [pluginCypress.configs.recommended],
    languageOptions: { globals: globals.mocha },
    rules: {
      // Las E2E usan las respuestas reales de MSW en el navegador: interceptarlas probaría otra cosa
      'no-restricted-properties': ['error', { object: 'cy', property: 'intercept', message: 'Las E2E usan MSW tal como corre en el sitio: sin cy.intercept.' }],
    },
  },
])
