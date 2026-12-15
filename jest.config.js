import process from 'node:process'

// Misma zona horaria en cualquier PC y en CI: las fechas de las sesiones se muestran en hora de Chile
process.env.TZ = 'America/Santiago'

/** @type {import('jest').Config} */
export default {
  // Entorno jsdom con fetch, Response, TextEncoder y streams de Node: lo que necesitan MSW 2, Apollo y React Router
  testEnvironment: 'jest-fixed-jsdom',
  setupFiles: ['<rootDir>/test/polyfills.js'],
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  // Cada jest.spyOn se deshace después de cada prueba, aunque la prueba falle
  restoreMocks: true,
  moduleNameMapper: {
    // Jest no entiende import.meta.env: el único módulo que lo lee se cambia por su versión de pruebas
    '/config/entorno(\\.js)?$': '<rootDir>/test/entorno.jest.js',
  },
  // También .mjs: algunas dependencias de MSW se publican así
  transform: { '\\.[mc]?jsx?$': 'babel-jest' },
  // Paquetes publicados solo como ESM: babel-jest los pasa a CommonJS (solo los que fallaban)
  transformIgnorePatterns: ['/node_modules/(?!(rettime|until-async|@open-draft/deferred-promise|react-router|@remix-run/route-pattern|cookie-es)/)'],
  // Las pruebas E2E van aparte, con Cypress (npm run e2e)
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/cypress/', '<rootDir>/dist/'],

  // Cobertura de todo src, también de los archivos que ninguna prueba importa
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/**/*.test.{js,jsx}',
    // Punto de entrada del navegador: solo llama al arranque (src/arranque.jsx se mide aparte)
    '!src/main.jsx',
    // Worker de MSW solo para el navegador; en Node se usa src/mocks/node.js
    '!src/mocks/browser.js',
    // Lee import.meta.env; en Jest se reemplaza por test/entorno.jest.js
    '!src/config/entorno.js',
  ],
  // Aparte de la cobertura E2E (coverage/e2e), para que un reporte no pise al otro
  coverageDirectory: 'coverage/unit',
  coverageReporters: ['text', 'text-summary', 'html', 'lcov'],
  // La instrucción pide 70 % y el "Completamente logrado" de la pauta, 90 %: el proyecto exige 90 %.
  // Si alguna métrica baja de ahí, npm run test:coverage falla (también en GitHub Actions)
  coverageThreshold: {
    global: { statements: 90, branches: 90, functions: 90, lines: 90 },
  },
}
