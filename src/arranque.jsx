import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import FallaArranque from './components/templates/FallaArranque.jsx'
import { BASE_URL, MODO } from './config/entorno.js'
import { manejarSinSimular } from './mocks/sinSimular.js'
import { registrarFallo } from './utils/registro.js'

const cargarWorker = async () => (await import('./mocks/browser.js')).worker

/**
 * Arranca la app de la biblioteca: primero la API simulada (MSW en un Service Worker) y después la app, para que
 * la primera consulta ya encuentre la API. Si no se puede, muestra FallaArranque.
 * Recibe sus dependencias como parámetros para poder probarse en Jest.
 * Devuelve { estado: 'lista' | 'falla' | 'navegador', raiz }.
 */
export async function iniciarAplicacion({
  contenedor,
  navegador = globalThis.navigator,
  obtenerWorker = cargarWorker,
  modo = MODO,
  base = BASE_URL,
}) {
  const raiz = createRoot(contenedor)

  if (!('serviceWorker' in navegador)) {
    raiz.render(<FallaArranque motivo="navegador" />)
    return { estado: 'navegador', raiz }
  }

  try {
    const worker = await obtenerWorker()
    await worker.start({
      onUnhandledRequest: manejarSinSimular(modo),
      quiet: modo === 'production',
      // El worker y su alcance viven en la ruta base del sitio (también bajo una subruta)
      serviceWorker: { url: `${base}mockServiceWorker.js`, options: { scope: base } },
    })
  } catch (error) {
    registrarFallo('iniciar la API simulada', error)
    raiz.render(<FallaArranque motivo="servicio" />)
    return { estado: 'falla', raiz }
  }

  raiz.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  return { estado: 'lista', raiz }
}
