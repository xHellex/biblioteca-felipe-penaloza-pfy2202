import { useEffect } from 'react'
import { useDispatch, useSelector, useStore } from 'react-redux'
import { useSearchParams } from 'react-router'
import { generoElegido } from '../store/filtrosSlice.js'
import { seleccionarGeneroId } from '../store/selectores.js'
import { conParametro } from '../utils/parametros.js'

/**
 * El género del catálogo, en Redux y en la URL (?genero=), sin ciclos entre los dos:
 * - la persona elige un género → el mismo manejador despacha y actualiza la URL (sobre una copia);
 * - la URL cambia por fuera (carga, recarga, atrás y adelante) → un solo efecto despacha, y solo si
 *   el género del store es distinto.
 * El efecto depende solo de la URL y lee el store en el momento: si dependiera del género del store,
 * al elegir uno correría entre el despacho y la actualización de la URL y devolvería el anterior.
 * Devuelve [generoId, elegirGenero].
 */
export function useGeneroEnUrl() {
  const store = useStore()
  const dispatch = useDispatch()
  const generoId = useSelector(seleccionarGeneroId)
  const [parametros, setParametros] = useSearchParams()
  const generoUrl = parametros.get('genero') || null

  useEffect(() => {
    if (seleccionarGeneroId(store.getState()) !== generoUrl) dispatch(generoElegido(generoUrl))
  }, [generoUrl, store, dispatch])

  const elegirGenero = (id) => {
    dispatch(generoElegido(id))
    setParametros((previos) => conParametro(previos, 'genero', id))
  }

  return [generoId, elegirGenero]
}
