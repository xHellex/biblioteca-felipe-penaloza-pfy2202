import { MENSAJES, permiteReintento } from '../../services/mensajes.js'
import Boton from '../atoms/Boton.jsx'
import Icono from '../atoms/Icono.jsx'

/**
 * El mensaje de una sección que depende de una petición, con el mismo criterio en toda la app.
 * consulta: { cargando, actualizando, error, recargar } de cualquier hook de datos.
 *
 * - error: título y sugerencia de la tabla de mensajes; Reintentar solo si el tipo lo permite.
 * - cargando (primera vez, sin datos): aviso visible y para lectores de pantalla; el esqueleto lo pone la sección.
 * - actualizando (con datos a la vista): aviso "Actualizando…" visible sobre los datos anteriores.
 * - vacio: título, detalle y una acción sugerida.
 * children: las alternativas junto a Reintentar, o la acción del estado vacío.
 */
export default function MensajeEstado({ consulta = {}, vacio = false, textoCargando = 'Cargando…', textoVacio, children }) {
  const { cargando, actualizando, error, recargar } = consulta

  if (error) {
    const textos = MENSAJES[error.tipo] ?? MENSAJES.respuesta
    return (
      <div role="alert" className="rounded-2xl border-l-4 border-biblio-700 bg-biblio-50 p-5">
        <p className="flex items-center gap-2 text-lg font-bold text-biblio-900">
          <Icono nombre="alerta" /> {textos.titulo}
        </p>
        <p className="mt-1 break-words text-slate-800">{error.message}</p>
        <p className="mt-1 text-sm text-slate-700">{textos.sugerencia}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {recargar && permiteReintento(error) && <Boton onClick={recargar}>Reintentar</Boton>}
          {children}
        </div>
      </div>
    )
  }

  if (cargando) {
    return <output className="text-sm font-semibold text-slate-600">{textoCargando}</output>
  }

  if (actualizando) {
    return <output className="self-start rounded-full bg-biblio-50 px-3 py-1 text-sm font-semibold text-biblio-900">Actualizando…</output>
  }

  if (vacio) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
        <p className="text-lg font-bold text-slate-800">{textoVacio.titulo}</p>
        <p className="mt-1 text-slate-600">{textoVacio.detalle}</p>
        {children && <div className="mt-4 flex flex-wrap justify-center gap-3">{children}</div>}
      </div>
    )
  }

  return null
}
