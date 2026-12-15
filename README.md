# Lecturas para Todos · Préstamos de la biblioteca

**Evaluación Final Transversal**, Desarrollo Frontend II (PFY2202), semana 9.
Autor: Felipe Peñaloza.

Sistema de solo lectura para la biblioteca "Lecturas para Todos": los usuarios con sus préstamos y los libros por género (como máximo 10 por género), con sus copias prestadas y disponibles y quién las tiene. React, React Router, React Redux y Tailwind CSS, con un backend simulado por REST y GraphQL (MSW).

> En desarrollo. Este README se completa con los resultados, la API, Redux, las pruebas y las coberturas.

## Registro de pruebas

Se actualiza en el mismo commit que cambia las pruebas.

| Fecha | Paso | Pruebas de Jest | Stmts | Branch | Funcs | Lines | Umbral |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: |
| 15-12-2026 | Proyecto base con los módulos heredados de S8 (B0) | 53 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | Arranque con Redux (RTK Query) y Apollo (B2) | 72 | 100 % | 100 % | 100 % | 100 % | 90 % |

## Comandos

Requisitos: **Node 22** o superior y, para las pruebas E2E, **Google Chrome**.

```bash
npm install
npm run dev             # http://localhost:5173
npm run lint            # ESLint
npm test                # Jest + React Testing Library
npm run test:coverage   # con cobertura (umbral obligatorio del 90 %)
npm run e2e             # Cypress sin interfaz, en Chrome
npm run e2e:abrir       # la interfaz de Cypress
npm run e2e:electron    # Cypress en Electron, sin necesitar Chrome
npm run e2e:cobertura   # Cypress con el build instrumentado: cobertura E2E (umbral obligatorio del 60 %)
```

Los reportes HTML quedan en `coverage/unit/index.html` (Jest) y `coverage/e2e/index.html` (Cypress).

## Arranque y proveedores

`src/main.jsx` solo llama a `iniciarAplicacion()` (`src/arranque.jsx`, heredado de S8 con sus pruebas): primero inicia la API simulada (MSW) y después muestra la app; si no puede, muestra `FallaArranque`, sin términos técnicos.

`App.jsx` separa **los proveedores** de lo que se muestra, para que las pruebas monten las vistas con los suyos:

- **`Proveedores`**: el store de Redux (`crearStore`), el cliente Apollo (`crearClienteApollo`) y `BrowserRouter` en la ruta base del sitio. Cada uno se crea una vez por sesión; las pruebas crean uno nuevo por prueba, para que la caché de una no responda en la siguiente.
- **El store** (`src/store/`) tiene la caché de **RTK Query** para toda la API REST. Su `baseQueryRest` usa el cliente heredado (`obtenerJSON`), así que cada falla llega con el mismo tipo de la tabla de mensajes (`servidor`, `red`, `no-encontrado`, `sin-servicio`, incluido un 200 en HTML, o `respuesta`), registrada una sola vez en la consola de desarrollo. El error se guarda como un objeto simple, porque Redux exige datos serializables. Una petición cancelada (al salir de una vista) devuelve el tipo `cancelada` y no se registra como falla.

## Cobertura de las pruebas E2E

La instrucción pide una cobertura E2E superior al 50 %. Contar pruebas no la demuestra, así que se mide: qué porcentaje del código de la app (`src/`, sin el backend simulado de `src/mocks/`) ejecutan las pruebas de Cypress.

**Cómo funciona `npm run e2e:cobertura`:**

1. **`npm run build:e2e`** (`scripts/build-e2e.js`) hace el mismo build de producción, pero activa `COBERTURA`. Con esa variable, `vite.config.js` agrega el plugin `coberturaIstanbul`, que pasa cada archivo de `src/` por `istanbul-lib-instrument`: le agrega un contador por sentencia, rama y función, guardados en `window.__coverage__`.
   - Instrumenta **el código original, antes de que React compile el JSX** (`enforce: 'pre'`). Así las líneas del reporte son las del código fuente.
   - Solo toma los archivos de la carpeta `src/` de este proyecto: también hay carpetas `src` dentro de `node_modules`, y una primera versión que buscaba cualquier `/src/` las instrumentaba.
2. **Cypress** corre las pruebas contra ese build. `cypress/support/cobertura.js` guarda el `window.__coverage__` de cada página que carga la app (también después de `cy.visit` o `cy.reload`, que empiezan con los contadores en cero) y, al terminar cada prueba, lo envía a la tarea `juntarCobertura` de `cypress.config.js`, que suma todo en `.nyc_output/out.json`.
3. **`npm run cobertura:e2e`** (`scripts/cobertura-e2e.js`) genera el reporte con `nyc` en `coverage/e2e/` y aplica el umbral del 60 % (sentencias, funciones y líneas). Con `all: true` (`.nycrc.json`), **los archivos de `src/` que ninguna página cargó cuentan con 0 %**: un archivo sin usar baja el porcentaje en vez de quedar fuera del cálculo.

**Comprobado:**

- Con un archivo temporal que nada importaba, el reporte lo mostró con 0 % y el porcentaje total bajó; al borrarlo, desapareció del reporte.
- El umbral corta: con un umbral por encima del valor medido (61 % frente a 60,86 %), `nyc check-coverage` terminó con el código 1, y con el 60 % terminó con 0.
- El build normal (`npm run build`) no contiene `__coverage__`. El trabajo "Build sin instrumentar" de GitHub Actions lo revisa en cada push: hace el build y falla si encuentra `__coverage__` en `dist/`. Se probó la comprobación en los dos sentidos: pasa con `npm run build` y falla con `npm run build:e2e`.

**Estado actual (15-12-2026, paso B1):** la cobertura E2E es del **20 %** (14 de 70 sentencias) y `npm run e2e:cobertura` todavía **no pasa el umbral**. Hoy la única prueba E2E es la de humo, y la app solo muestra la portada: los módulos heredados de S8 (`clienteRest`, `mensajes`, `urlApi`, `validacion`) ya cuentan con 0 %, pero ninguna vista los usa todavía. El porcentaje se completa con las vistas y los flujos E2E (pasos B5 a B11).

**Por qué no se usaron los plugins habituales:**

- **`@cypress/code-coverage`** exige como dependencias webpack, `babel-loader` y `@babel/core` 7, y este proyecto usa Babel 8 (para Jest). npm no lo instala (`ERESOLVE`). Forzarlo con `--legacy-peer-deps` obligaría a instalar siempre así, también en CI, y escondería otros conflictos reales. Su trabajo en Cypress (guardar `window.__coverage__` y sumarlo) son las pocas líneas de `cypress/support/cobertura.js` y de la tarea `juntarCobertura`.
- **`vite-plugin-istanbul`** se instala, pero daba números falsos: instrumenta el código **después** de que React compila el JSX y, al volver a las líneas originales con el source map, perdía sentencias. `App.jsx` salía con 0 % aunque se mostraba en pantalla. Tampoco se puede hacer que instrumente antes: arma su propio source map con un parser sin JSX, y el build falla.
