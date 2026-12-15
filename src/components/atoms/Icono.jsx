// Íconos SVG propios, sin emojis (se ven distinto en cada sistema)
const trazos = {
  libro: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM4 19a2 2 0 0 1 2-2h13',
  alerta: 'M12 3 2 20h20L12 3zM12 10v4M12 17v.5',
  check: 'M4 12l5 5L20 6',
  devuelto: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
}

/** Ícono decorativo: el texto que lo acompaña es lo que leen los lectores de pantalla. */
export default function Icono({ nombre, className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={trazos[nombre]} />
    </svg>
  )
}
