// Reporte y umbral de la cobertura E2E (npm run cobertura:e2e), a partir de .nyc_output/out.json,
// que escribe Cypress con el build instrumentado (ver cypress/support/cobertura.js).
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import process from 'node:process'

const CARPETA = '.nyc_output'

// Quita lo que dejó una corrida anterior de este script y conserva la cobertura de Cypress
for (const archivo of fs.readdirSync(CARPETA)) {
  if (archivo !== 'out.json') fs.rmSync(`${CARPETA}/${archivo}`, { recursive: true })
}

const nyc = (argumentos) => execSync(`npx nyc ${argumentos}`, { stdio: 'inherit' })
try {
  // Con all: true (.nycrc.json), nyc agrega con 0 % los archivos de src/ que ninguna página cargó
  nyc('--no-clean --silent node -e 0')
  nyc('report')
  nyc('check-coverage --statements 60 --functions 60 --lines 60')
} catch {
  // Nyc ya mostró qué métrica no alcanza el umbral: el script solo termina con error
  process.exitCode = 1
}
