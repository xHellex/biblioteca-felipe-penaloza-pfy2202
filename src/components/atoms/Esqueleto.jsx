/** Bloque gris que reserva el espacio del contenido mientras carga. El aviso para lectores de pantalla lo da MensajeEstado. */
export default function Esqueleto({ className }) {
  return <span aria-hidden="true" className={`block rounded-md bg-slate-200 motion-safe:animate-pulse ${className}`} />
}
