import { Link } from 'react-router'
import { TIPOS_USUARIO, contar } from '../../utils/formato.js'
import Icono from '../atoms/Icono.jsx'
import Insignia from '../atoms/Insignia.jsx'
import { Celda, Fila, Tabla } from '../molecules/Tabla.jsx'

const COLUMNAS = ['Nombre', 'Tipo', 'Préstamos', 'Atrasos']

/** RF1: las personas registradas, con cuántos libros tienen y cuántos están atrasados. */
export default function ListaUsuarios({ usuarios }) {
  return (
    <Tabla titulo="Personas registradas" columnas={COLUMNAS}>
      {usuarios.map((usuario) => {
        const { id, nombre, tipo, prestamosSinDevolver, prestamosAtrasados } = usuario
        return (
        <Fila key={id} data-testid="fila-usuario">
          <Celda etiqueta={COLUMNAS[0]}>
            <Link to={`/usuarios/${id}`} state={{ usuario }} className="font-semibold text-biblio-900 hover:underline">{nombre}</Link>
          </Celda>
          <Celda etiqueta={COLUMNAS[1]}>{TIPOS_USUARIO[tipo]}</Celda>
          <Celda etiqueta={COLUMNAS[2]}>{`${prestamosSinDevolver} sin devolver`}</Celda>
          <Celda etiqueta={COLUMNAS[3]}>
            {prestamosAtrasados > 0
              ? <Insignia tono="alerta"><Icono nombre="alerta" className="size-3.5" />{contar(prestamosAtrasados, 'atrasado', 'atrasados')}</Insignia>
              : <Insignia tono="biblio"><Icono nombre="check" className="size-3.5" />Al día</Insignia>}
          </Celda>
        </Fila>
        )
      })}
    </Tabla>
  )
}
