import { Link } from 'react-router'
import TituloPagina from '../components/atoms/TituloPagina.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import ResumenBiblioteca from '../components/organisms/ResumenBiblioteca.jsx'
import { consultaRest, useModoDemostracion, useTituloPagina } from '../hooks/usePagina.js'
import { useResumenQuery } from '../store/api.js'

/** La portada: los accesos al catálogo y a las personas, y el resumen de la biblioteca (REST), que carga y falla aparte. */
export default function PaginaInicio() {
  useTituloPagina('Inicio')
  const { rest: simular } = useModoDemostracion()
  const resumen = useResumenQuery({ simular })
  const consulta = consultaRest(resumen)

  return (
    <>
      <TituloPagina>Lecturas para Todos</TituloPagina>
      <p className="max-w-2xl text-lg text-slate-700">Consulta qué libros hay en cada género, cuántas copias quedan disponibles y quién tiene cada préstamo.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/libros" className="btn btn-primario">Ver el catálogo</Link>
        <Link to="/usuarios" className="btn btn-secundario">Ver las personas registradas</Link>
      </div>
      <MensajeEstado consulta={consulta} textoCargando="Cargando resumen…" />
      {resumen.data && !consulta.error && <ResumenBiblioteca resumen={resumen.data} />}
    </>
  )
}
