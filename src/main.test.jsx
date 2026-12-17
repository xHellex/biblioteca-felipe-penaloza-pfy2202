import { iniciarAplicacion } from './arranque.jsx'

// El punto de entrada solo debe llamar al arranque con el #root de index.html: el arranque se prueba aparte
jest.mock('./arranque.jsx', () => ({ iniciarAplicacion: jest.fn() }))
jest.mock('./index.css', () => ({}))

test('main.jsx arranca la aplicación una vez, en el #root de index.html', async () => {
  const raiz = document.createElement('div')
  raiz.id = 'root'
  document.body.append(raiz)

  await import('./main.jsx')

  expect(iniciarAplicacion).toHaveBeenCalledTimes(1)
  expect(iniciarAplicacion).toHaveBeenCalledWith({ contenedor: raiz })
})
