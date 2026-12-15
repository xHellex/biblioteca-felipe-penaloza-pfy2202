import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { defineConfig } from 'cypress'
import libCobertura from 'istanbul-lib-coverage'

// Donde nyc busca la cobertura para el reporte (npm run cobertura:e2e)
const CARPETA_COBERTURA = '.nyc_output'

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
    setupNodeEvents(on) {
      // Cobertura E2E (cypress/support/cobertura.js): cada corrida empieza de cero y suma la de cada página
      let mapa = libCobertura.createCoverageMap({})
      on('before:run', () => {
        mapa = libCobertura.createCoverageMap({})
        fs.rmSync(CARPETA_COBERTURA, { recursive: true, force: true })
      })
      // Un reintento no queda escondido: cada prueba que necesitó más de un intento deja un aviso.
      // En GitHub Actions, "::warning" aparece en el resumen de la corrida; en el PC, en la consola
      on('after:spec', (spec, resultados) => {
        for (const prueba of resultados?.tests ?? []) {
          if (prueba.attempts.length > 1) {
            process.stdout.write(`::warning title=Reintento de Cypress::${spec.relative}: "${prueba.title.join(' > ')}" terminó en el intento ${prueba.attempts.length} (${prueba.state})\n`)
          }
        }
      })
      on('task', {
        juntarCobertura(json) {
          // Rutas en el formato del sistema ("\\" en Windows), las mismas que usa nyc para los archivos
          // que ninguna página cargó (all: true en .nycrc.json); si no, un archivo saldría dos veces
          const cobertura = Object.fromEntries(Object.values(JSON.parse(json)).map((archivo) => {
            const ruta = path.resolve(archivo.path)
            return [ruta, { ...archivo, path: ruta }]
          }))
          mapa.merge(cobertura)
          fs.mkdirSync(CARPETA_COBERTURA, { recursive: true })
          fs.writeFileSync(`${CARPETA_COBERTURA}/out.json`, JSON.stringify(mapa.toJSON()))
          return null
        },
      })
    },
  },
})
