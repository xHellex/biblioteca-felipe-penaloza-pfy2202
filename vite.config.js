import process from 'node:process'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { createInstrumenter, defaultOpts } from 'istanbul-lib-instrument'
import { defineConfig } from 'vite'

/*
 * Cobertura de las pruebas E2E: solo el build de npm run build:e2e (scripts/build-e2e.js activa COBERTURA)
 * agrega los contadores de istanbul. Se mide la app (src/) y no el backend simulado (src/mocks/).
 * Instrumenta el código original, antes de que React compile el JSX ('pre'): así las líneas del reporte
 * son las reales y no dependen de un source map. (vite-plugin-istanbul instrumenta después, y al volver
 * a las líneas originales perdía sentencias.)
 */
function coberturaIstanbul() {
  const instrumentador = createInstrumenter({
    coverageGlobalScope: 'globalThis',
    coverageGlobalScopeFunc: false,
    esModules: true,
    compact: false,
    produceSourceMap: true,
    parserPlugins: [...defaultOpts.parserPlugins, 'jsx'],
  })
  // Los ids de Vite usan "/": se compara con la carpeta src/ de este proyecto, no con cualquier ".../src/"
  // (también hay carpetas src dentro de node_modules)
  const carpetaSrc = fileURLToPath(new URL('./src/', import.meta.url)).replaceAll('\\', '/')
  const esDeLaApp = (id) => id.startsWith(carpetaSrc) && /\.jsx?$/.test(id) && !/\/src\/mocks\/|\.test\.jsx?$/.test(id)
  return {
    name: 'cobertura-istanbul',
    enforce: 'pre',
    apply: 'build',
    transform(codigo, id) {
      if (!esDeLaApp(id)) return null
      return { code: instrumentador.instrumentSync(codigo, id), map: instrumentador.lastSourceMap() }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), process.env.COBERTURA === 'true' && coberturaIstanbul()],
})
