const TEXTOS = {
  servicio: {
    titulo: 'No pudimos abrir la biblioteca',
    detalle: 'Algo falló al preparar la aplicación.',
    sugerencia: 'Recarga la página. Si sigue sin abrir, vuelve a intentarlo en unos minutos.',
  },
  navegador: {
    titulo: 'Este navegador no puede abrir la biblioteca',
    detalle: 'La biblioteca necesita una función que este navegador o esta ventana tienen desactivada.',
    sugerencia: 'Ábrelo en una ventana normal de Chrome, Edge o Firefox.',
  },
}

/**
 * Aviso cuando la aplicación no puede arrancar. Es un componente de React (no innerHTML):
 * los textos se escapan solos y el aviso se puede probar. Sin términos técnicos: el detalle
 * del fallo queda en la consola con registrarFallo.
 */
export default function FallaArranque({ motivo }) {
  const { titulo, detalle, sugerencia } = TEXTOS[motivo]
  return (
    <main role="alert" className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-3 p-6">
      <h1 className="text-2xl font-bold text-slate-900">{titulo}</h1>
      <p className="text-slate-700">{detalle}</p>
      <p className="text-slate-700">{sugerencia}</p>
    </main>
  )
}
