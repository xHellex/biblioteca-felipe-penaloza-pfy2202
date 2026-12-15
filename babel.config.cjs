// Solo lo usa Jest (babel-jest): Vite compila con su propio plugin y no lee este archivo.
// Es .cjs porque el paquete es "type": "module".

/**
 * React Router 8 lee import.meta.hot en su modo framework (SSR), que esta app no usa.
 * En CommonJS import.meta no existe: dentro de node_modules se reemplaza por un objeto vacío.
 * El código de la app no lo necesita: su único import.meta.env está en src/config/entorno.js,
 * que Jest cambia por test/entorno.jest.js.
 */
function importMetaVacio({ types: t }) {
  return {
    visitor: {
      MetaProperty(ruta) {
        if (ruta.node.meta.name === 'import') ruta.replaceWith(t.objectExpression([]))
      },
    },
  }
}

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  overrides: [{ test: /node_modules/, plugins: [importMetaVacio] }],
}
