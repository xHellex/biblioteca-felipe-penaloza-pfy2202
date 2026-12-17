import { iniciarAplicacion } from './arranque.jsx'

// El punto de entrada solo debe llamar al arranque con el #root de index.html: el arranque se prueba aparte
jest.mock('./arranque.jsx', () => ({ iniciarAplicacion: jest.fn() }))
jest.mock('./index.css', () => ({}))

test('main.jsx arranca la aplicación una vez, en el #root de index.html', () => {
  document.body.innerHTML = '<div id="root"></div>'

  jest.isolateModules(() => {
    require('./main.jsx')
  })

  expect(iniciarAplicacion).toHaveBeenCalledTimes(1)
  expect(iniciarAplicacion).toHaveBeenCalledWith({ contenedor: document.getElementById('root') })
})
