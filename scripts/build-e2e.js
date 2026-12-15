// Build instrumentado para medir la cobertura de las pruebas E2E (npm run build:e2e).
// Es el mismo build de producción, con el contador de istanbul en cada línea de src/ (ver vite.config.js).
import process from 'node:process'
import { build } from 'vite'

process.env.COBERTURA = 'true'
await build()
