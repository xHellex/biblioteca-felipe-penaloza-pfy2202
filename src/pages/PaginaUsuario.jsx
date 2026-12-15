import { useDispatch, useSelector } from 'react-redux'
import { Link, useLocation, useParams } from 'react-router'
import TituloPagina from '../components/atoms/TituloPagina.jsx'
import FiltroEstado from '../components/molecules/FiltroEstado.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import { EsqueletoTabla } from '../components/molecules/Tabla.jsx'
import ListaPrestamos from '../components/organisms/ListaPrestamos.jsx'
import { usePrestamosDeUsuario } from '../hooks/useConsultaGraphql.js'
import { consultaRest, useModoDemostracion, useTituloPagina } from '../hooks/usePagina.js'
import { useUsuarioQuery } from '../store/api.js'
import { estadoPrestamosElegido } from '../store/filtrosSlice.js'
import { contarPorFiltro, seleccionarEstadoPrestamos, seleccionarPrestamosFiltrados } from '../store/selectores.js'
import { TIPOS_USUARIO, contar } from '../utils/formato.js'

const VACIO_FILTRO = {
  alDia: { titulo: 'No tiene préstamos al día', detalle: 'Elige "Todos" para ver también los atrasados y los devueltos.' },
  atrasados: { titulo: 'No tiene préstamos atrasados', detalle: 'Elige "Todos" para ver todos sus préstamos.' },
}

/**
 * RF1: una persona y sus préstamos (título, autor, ISBN y fechas), filtrables por estado (Redux).
 * El encabezado sale de la lista (location.state) o de REST; los préstamos, de GraphQL.
 */
export default function PaginaUsuario() {
  const { id } = useParams()
  const { state } = useLocation()
  const dispatch = useDispatch()
  const modo = useModoDemostracion()
  const desdeLista = state?.usuario?.id === id ? state.usuario : null
  const usuarioRest = useUsuarioQuery({ id, simular: modo.rest }, { skip: Boolean(desdeLista) })
  const consultaUsuario = consultaRest(usuarioRest)
  const prestamos = usePrestamosDeUsuario(id, { simular: modo.graphql })
  const filtro = useSelector(seleccionarEstadoPrestamos)
  const filtrados = useSelector((estado) => seleccionarPrestamosFiltrados(estado, prestamos.datos?.prestamos))
  const usuario = desdeLista ?? usuarioRest.data
  const noExiste = consultaUsuario.error?.tipo === 'no-encontrado'
  const titulo = usuario?.nombre ?? (consultaUsuario.error ? 'Persona' : 'Cargando persona…')
  useTituloPagina(titulo)

  const sinPrestamos = { titulo: `${prestamos.datos?.nombre} no tiene préstamos`, detalle: 'Cuando pida un libro, aparecerá aquí.' }
  const textoVacio = prestamos.datos?.prestamos.length === 0 ? sinPrestamos : VACIO_FILTRO[filtro]

  return (
    <>
      <Link to="/usuarios" className="inline-flex min-h-11 items-center self-start font-semibold text-biblio-900 hover:underline">Volver a las personas</Link>
      <TituloPagina>{titulo}</TituloPagina>
      <section aria-label="Datos de la persona" className="flex flex-col gap-1">
        {usuario ? (
          <p className="text-lg text-slate-800">
            {TIPOS_USUARIO[usuario.tipo]} · {usuario.prestamosSinDevolver} sin devolver · {contar(usuario.prestamosAtrasados, 'atrasado', 'atrasados')}
          </p>
        ) : (
          <MensajeEstado consulta={consultaUsuario} textoCargando="Cargando los datos de la persona…">
            <Link to="/usuarios" className="btn btn-secundario">Ver las personas registradas</Link>
          </MensajeEstado>
        )}
      </section>
      {!noExiste && (
        <section aria-labelledby="titulo-prestamos" className="flex flex-col gap-4">
          <h2 id="titulo-prestamos" className="text-2xl font-bold">Préstamos</h2>
          <FiltroEstado estado={filtro} conteos={prestamos.datos && contarPorFiltro(prestamos.datos.prestamos)} onCambiar={(valor) => dispatch(estadoPrestamosElegido(valor))} />
          <MensajeEstado consulta={prestamos} textoCargando="Cargando préstamos…" />
          {prestamos.cargando && <EsqueletoTabla />}
          {prestamos.datos && <ListaPrestamos prestamos={filtrados} textoVacio={textoVacio} />}
        </section>
      )}
    </>
  )
}
