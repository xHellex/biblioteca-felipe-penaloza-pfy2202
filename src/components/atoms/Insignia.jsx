const tonos = {
  neutro: 'bg-slate-100 text-slate-700',
  biblio: 'bg-biblio-50 text-biblio-900',
  alerta: 'bg-amber-100 text-amber-900',
}

/** Etiqueta corta de solo lectura (un estado, el tipo de usuario, "Sin copias disponibles"). */
export default function Insignia({ tono, children }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tonos[tono]}`}>{children}</span>
}
