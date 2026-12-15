import { defineConfig } from 'cypress'

// Cypress prueba el build de producción (vite build + vite preview), con MSW activo en el
// navegador como en el sitio publicado. Lo levantan los scripts e2e y e2e:abrir.
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4173',
    viewportWidth: 1280,
    viewportHeight: 800,
    // Las capturas de los fallos quedan por defecto en cypress/screenshots
    video: false,
    // Un reintento solo sin interfaz (CI); en la interfaz un fallo se ve al tiro
    retries: { runMode: 1, openMode: 0 },
    // Botón "Run All Specs" en la interfaz (npm run e2e:abrir): corre todos los archivos seguidos
    experimentalRunAllSpecs: true,
  },
})
