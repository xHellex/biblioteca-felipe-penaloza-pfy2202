import Icono from './Icono.jsx'
import Insignia from './Insignia.jsx'

// Cada estado se reconoce por su texto y su ícono, no solo por el color
const ESTADOS = {
  activo: { texto: 'Activo', icono: 'check', tono: 'biblio' },
  atrasado: { texto: 'Atrasado', icono: 'alerta', tono: 'alerta' },
  devuelto: { texto: 'Devuelto', icono: 'devuelto', tono: 'neutro' },
}

/** El estado de un préstamo (activo, atrasado o devuelto), como texto con ícono y color. */
export default function EstadoPrestamo({ estado }) {
  const { texto, icono, tono } = ESTADOS[estado]
  return (
    <Insignia tono={tono}>
      <Icono nombre={icono} className="size-3.5" />
      {texto}
    </Insignia>
  )
}
