// Solo lo usa Jest (babel-jest): Vite compila con su propio plugin y no lee este archivo.
// Es .cjs porque el paquete es "type": "module".

/**
 * Solo para pruebas: Jest corre en CommonJS, donde import.meta no existe. Este plugin lo cambia por un objeto fijo.
 * - En la app, por { env: { BASE_URL: '/', MODE: 'test' } }: así src/config/entorno.js, el único que lee
 *   import.meta.env, se prueba y se mide tal cual, sin reemplazarlo por otro archivo.
 * - En node_modules, por un objeto vacío: React Router 8 lee import.meta.hot en su modo framework (SSR),
 *   que esta app no usa.
 * Vite no usa este archivo: en el navegador, import.meta.env lo pone Vite con los valores reales.
 */
const reemplazarImportMeta = (valor) => ({ types: t }) => ({
  visitor: {
    MetaProperty(ruta) {
      if (ruta.node.meta.name === 'import') ruta.replaceWith(t.valueToNode(valor))
    },
  },
})

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  overrides: [
    { test: /node_modules/, plugins: [reemplazarImportMeta({})] },
    { exclude: /node_modules/, plugins: [reemplazarImportMeta({ env: { BASE_URL: '/', MODE: 'test' } })] },
  ],
}
