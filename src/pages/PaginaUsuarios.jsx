import TituloPagina from '../components/atoms/TituloPagina.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import { EsqueletoTabla } from '../components/molecules/Tabla.jsx'
import ListaUsuarios from '../components/organisms/ListaUsuarios.jsx'
import { consultaRest, useModoDemostracion, useTituloPagina } from '../hooks/usePagina.js'
import { useUsuariosQuery } from '../store/api.js'

/** RF1: las personas registradas, con sus préstamos sin devolver y atrasados. */
export default function PaginaUsuarios() {
  useTituloPagina('Personas registradas')
  const { rest: simular } = useModoDemostracion()
  const usuarios = useUsuariosQuery({ simular })
  const consulta = consultaRest(usuarios)

  return (
    <>
      <TituloPagina>Personas registradas</TituloPagina>
      <MensajeEstado consulta={consulta} textoCargando="Cargando personas…" />
      {consulta.cargando && <EsqueletoTabla />}
      {usuarios.data && !consulta.error && <ListaUsuarios usuarios={usuarios.data} />}
    </>
  )
}
