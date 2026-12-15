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
| 15-12-2026 | Dominio: fechas, préstamos, copias e ISBN (B3) | 113 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | API REST simulada y datos con fechas relativas (B4) | 169 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | Redux: filtros, selectores, RTK Query y el género en la URL (B5) | 240 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | API GraphQL simulada, Apollo y modo demostración (B6) | 307 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | Componentes con Tailwind (B7) | 360 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | Páginas, rutas con carga diferida y escenarios de carga (B8) | 404 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | El género del libro en la API: insignia y "Volver al catálogo" (B8) | 408 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | Inicio con el resumen de la biblioteca y su coherencia con las demás rutas (B9) | 415 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | Cobertura unitaria revisada: exclusiones documentadas y umbral comprobado (B10) | 415 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | Flujos E2E y matriz de requisitos (B11; Jest sin cambios, E2E 91,64 % de sentencias) | 415 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 15-12-2026 | El filtro "Activos" pasa a "Al día", con el conteo de cada opción | 418 | 100 % | 100 % | 100 % | 100 % | 90 % |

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
- **El store** (`src/store/`) tiene la caché de **RTK Query** para toda la API REST. Su `baseQueryRest` usa el cliente heredado (`obtenerJSON`), así que cada falla llega con el mismo tipo de la tabla de mensajes (`servidor`, `red`, `no-encontrado`, `sin-servicio`, incluido un 200 en HTML, o `respuesta`), registrada una sola vez en la consola de desarrollo. El error se guarda como un objeto simple, porque Redux exige datos serializables. Una petición abortada (`abort()` de RTK Query) devuelve el tipo `cancelada` y no se registra como falla. Salir de una vista **no** aborta la petición: RTK Query solo deja de escucharla, y la respuesta queda en la caché para la próxima vez.

## Dominio

Las reglas del caso viven en `src/dominio/`, como **funciones puras**: no leen la hora del sistema ni piden nada a la red, así que cada prueba fija sus datos y su fecha. Las fechas de las pruebas son de 2030: si una función leyera la fecha del equipo en vez del reloj recibido, la prueba fallaría.

| Función | Regla |
| :--- | :--- |
| `hoyEnChile(ahora)` (`fechas.js`) | El día de hoy **en Chile**, como `YYYY-MM-DD`, según la hora recibida (reloj inyectado). Usa `Intl` con `America/Santiago`, así que no depende de la zona horaria del equipo: las pruebas pasan igual con el equipo en UTC o en Tokio |
| `esFechaIso(valor)` (`fechas.js`) | Las fechas de préstamo y devolución son **días, sin hora** (`'2030-12-11'`), y tienen que existir en el calendario (no `2030-02-30`) |
| `estadoPrestamo(prestamo, ahora)` (`prestamos.js`) | `devuelto` si el libro volvió (aunque haya vuelto tarde); `atrasado` si no volvió y la fecha prevista es **anterior** a hoy en Chile; si no, `activo`. **El día que vence todavía no cuenta como atraso** |
| `resumenCopias(copiasTotales, prestamos)` (`copias.js`) | Las prestadas son los préstamos sin devolver (activos o atrasados); las disponibles, el resto, nunca negativas |
| `esIsbn13(valor)` (`isbn.js`) | 13 dígitos sin guiones, prefijo 978 o 979, y el dígito verificador correcto |

**Los bordes probados:** un préstamo que vence mañana, hoy y ayer; el cambio de día a la medianoche de Chile y no a la de UTC, en verano (UTC−3) y en invierno (UTC−4); el último día del año en Chile, cuando en UTC ya es el siguiente; un libro devuelto con atraso; y los ISBN inválidos por el dígito verificador, por un dígito cambiado, por el largo (12, 14 y un ISBN-10), por el prefijo y por tener letras o guiones.

**El ISBN se muestra sin guiones.** Dividir un ISBN-13 en sus partes (`978-84-376-0494-7`) depende de rangos que asigna la agencia internacional del ISBN para cada país y editorial; partirlo en posiciones fijas daría guiones incorrectos. Los 13 dígitos seguidos son una forma válida de escribirlo.

## Componentes

Los componentes (`src/components/`) siguen el diseño atómico y solo muestran lo que reciben: los datos llegan desde las páginas (`src/pages/`).

| Nivel | Componentes |
| :--- | :--- |
| Átomos | `Boton`, `Esqueleto`, `Icono`, `Insignia`, `EstadoPrestamo`, `Fecha` |
| Moléculas | `TarjetaLibro`, `AvisoLimite`, `SelectorGenero`, `CampoBusqueda`, `FiltroEstado`, `Tabla` (con `Fila`, `Celda` y `EsqueletoTabla`) y `MensajeEstado` (heredado de S8) |
| Organismos | `CatalogoGenero`, `ListaPrestamos`, `ListaPrestatarios`, `ListaUsuarios` y `ResumenBiblioteca` |

- **Tailwind en todo el sitio, sin `style=`.** El lint lo controla: una regla de `no-restricted-syntax` rechaza el atributo `style` en el JSX (comprobado agregando uno a propósito). Las clases comunes (`.btn`, `.control`) están en `index.css`, en la capa `components`.
- **Los estados del préstamo se leen como texto,** no solo por el color: "Activo", "Atrasado" y "Devuelto", cada uno con un ícono decorativo (`aria-hidden`). Las pruebas comprueban que los tres textos son distintos y que el ícono no se lee aparte.
- **Las copias, como "2 de 5 disponibles"** (en singular, "1 de 1 disponible"). Las marcas de colores bajo el texto son decorativas; si no queda ninguna copia, la tarjeta también lo dice: "Sin copias disponibles".
- **Las tablas pasan a tarjetas en móvil.** Es la misma tabla en el DOM, no dos copias. En pantallas chicas cada fila se ve como tarjeta y cada celda muestra su etiqueta; los roles explícitos (`table`, `row`, `cell`) conservan la tabla para los lectores de pantalla aunque cambie su `display`, y la etiqueta de móvil es `aria-hidden` porque el encabezado de la columna ya la anuncia. Una prueba revisa el atributo `role` de cada parte (`table`, `rowgroup`, `row`, `columnheader` y `cell`): Testing Library deduce los roles de las etiquetas, así que solo el atributo demuestra que están escritos, y Safari, por ejemplo, deja de exponer la tabla si faltan.
- **Diseño responsivo:** el catálogo tiene 1, 2 o 3 columnas según el ancho, y los botones, listas y cuadros de texto miden al menos 44 px.
- **Convenciones**, con su prueba: sin términos técnicos en los textos (también en `aria-label`, `title` y `alt`), y `data-testid` solo en lo que se repite (`tarjeta-libro`, `fila-prestamo`, `fila-prestatario`, `fila-usuario`).

**Revisión visual (15-12-2026):** con una galería temporal de los componentes, servida por Vite con los datos del mock, Cypress tomó capturas en Chrome a 375 y 1280 px. Comprobó que no hay desplazamiento horizontal y que ningún botón, lista o cuadro de texto mide menos de 44 px. A 1280 px el catálogo queda en 3 columnas con las tablas completas; a 375 px, en una columna y con las tablas como tarjetas. La galería y las capturas se borraron después: las capturas definitivas son de las páginas (paso B12).

## Páginas y rutas

| Ruta | Página | Datos |
| :--- | :--- | :--- |
| `/` | Inicio | Los accesos al catálogo y a las personas, y el resumen de la biblioteca por REST (`/api/resumen`): libros, copias, prestadas, atrasadas y personas, a la fecha de hoy en Chile |
| `/libros?genero=` | Catálogo (RF2) | REST: los géneros y hasta 10 libros del género, con sus copias |
| `/libros/:id` | Libro (RF2) | El encabezado viene de la tarjeta (`location.state`) o de REST, con su género como insignia; quién lo tiene, de GraphQL |
| `/usuarios` | Personas registradas (RF1) | REST: cada persona con sus préstamos sin devolver y atrasados |
| `/usuarios/:id` | Persona (RF1) | El encabezado viene de la lista o de REST; sus préstamos, de GraphQL, filtrables por estado (Redux) |
| Cualquier otra | Página no encontrada | Enlace al inicio |

- **Plantilla común** (`PlantillaSitio`): salto al contenido, menú "Principal" con la página actual marcada (`aria-current`), aviso del modo demostración con el enlace para salir (conserva los demás parámetros), la página y el pie.
- **Carga diferida:** cada página es un archivo aparte (`React.lazy`). El `Suspense` está **dentro de la plantilla**, alrededor del `<Outlet>`: mientras llega la página, la cabecera y el menú ya se ven, con el aviso "Cargando página…".
- **Rutas accesibles:** cada página pone el título de la pestaña ("El hobbit · Lecturas para Todos"). Al navegar, el foco va al `<h1>` de la página nueva; en la primera carga no se mueve. Lo hace el título al montarse (`TituloPagina`), porque con la carga diferida la página puede llegar después del cambio de ruta.
- **El resumen del inicio** carga y falla aparte: mientras llega, "Cargando resumen…", y los accesos ya se pueden usar; si falla, el mensaje queda en su lugar con Reintentar. Si falla una nueva petición, no quedan a la vista los totales anteriores, porque podrían no ser los de hoy. Al volver al inicio, sale de la caché, sin pedir de nuevo.
- **Cada parte falla por separado:** si GraphQL no responde, el libro muestra su encabezado y el error solo en "Quién tiene el libro"; si REST falla, los prestatarios siguen visibles.
- **El modo demostración** (`?simular=`) llega a cada API solo con lo que ella sabe simular: `servidor`, `red` y `forma` a REST, y `graphql` a GraphQL.
- **"Volver al catálogo" lleva al género del libro** (`/libros?genero=<generoId>`), con el `generoId` que trae el propio libro, no con el de Redux. Así funciona también después de una recarga (F5), cuando Redux empieza vacío: `location.state` sobrevive y trae el libro con su género. El nombre de la insignia sale de la lista de géneros, que está en la caché de RTK Query si se llegó desde el catálogo. El menú "Catálogo" sí sigue a Redux: lleva al último género elegido, o al catálogo sin género después de recargar.

### Tabla de escenarios de carga

Cada fila es una prueba de `src/pages/escenarios.test.jsx`, escrita antes que las páginas. Cuentan las peticiones que salen de verdad hacia MSW.

| Escenario | Lo que se ve | REST | GraphQL |
| :--- | :--- | :-: | :-: |
| Primera carga de un género | "Cargando libros…" y el esqueleto; después 10 tarjetas | 2 | 0 |
| Cambiar de género con libros a la vista | Las tarjetas anteriores con "Actualizando…" | 1 | 0 |
| Volver a un género ya visto | Las tarjetas al instante, sin indicador (caché de RTK Query) | 0 | 0 |
| Abrir un libro desde el catálogo | El título al instante; esqueleto y "Cargando préstamos…" en los prestatarios | 0 | 1 |
| Recargar un libro al que se llegó desde el catálogo | El título al instante (`location.state`); la lista de géneros se pide para el nombre de la insignia | 1 | 1 |
| Un `state` de otro libro | Se ignora: el libro y los géneros se piden a la API | 2 | 1 |
| Un `state` de otra persona | Se ignora: el encabezado se pide a la API | 1 | 1 |
| Abrir un libro por enlace directo | "Cargando libro…" en el título; las dos partes cargan por separado (REST: el libro y los géneros) | 2 | 1 |
| Volver a un libro ya visitado | Todo al instante, desde las dos cachés | 0 | 0 |
| Abrir una persona desde la lista | El nombre al instante y sus 4 préstamos | 0 | 1 |
| Reintentar tras un error en la primera carga | "Cargando libros…" en lugar del mensaje; después los libros | 1 | 0 |

Al reintentar después de un error, RTK Query no marca `isLoading` (ya hubo un resultado, aunque fuera un error). Por eso `consultaRest` considera "cargando" cualquier petición sin datos que mostrar, y "actualizando" la que tiene datos a la vista. RTK Query avisa a la vista del inicio de la petición en el cuadro siguiente al clic (`autoBatch`), no en el mismo.

### División del build

Con Redux, Apollo y el handler GraphQL de MSW (que usa el paquete `graphql` completo), el archivo principal llegó a 677 kB y Vite advertía que pasaba de 500 kB. **No se subió el límite** (`chunkSizeWarningLimit`):

1. **Los mocks** se cargan con `import()` dinámico desde `arranque.jsx` (desde B0): quedan en `browser-*.js`.
2. **Cada página con `React.lazy`:** el principal bajó a 547 kB, todavía sobre el límite.
3. **Las librerías en archivos compartidos.** Antes de configurar se revisó la documentación de Rolldown, el empaquetador de Vite 8: `manualChunks` (de Rollup) y `advancedChunks` quedaron **obsoletos**, y la opción vigente es `build.rolldownOptions.output.codeSplitting.groups`. Hay 4 grupos: `react` (con React Router), `redux`, `apollo` y `graphql`. Cada grupo arrastra lo que importa, así que `graphql` tiene más prioridad, para no quedar dentro de `apollo`: lo comparten Apollo y MSW, y está en un solo archivo.

| Archivo | Tamaño | gzip |
| :--- | :-: | :-: |
| `browser-*.js` (MSW y los datos, solo en el arranque) | 452,54 kB | 167,01 kB |
| `react-*.js` | 256,20 kB | 81,34 kB |
| `graphql-*.js` | 176,60 kB | 44,67 kB |
| `apollo-*.js` | 154,02 kB | 47,15 kB |
| `redux-*.js` | 85,24 kB | 28,10 kB |
| `index-*.js` (la app) | 13,89 kB | 5,79 kB |
| Cada página | de 0,5 a 4,9 kB | |

**En la CI**, un paso del trabajo "Build de producción y prueba de humo" falla si algún `.js` de `dist/assets` pasa de 500 kB (Vite solo lo advierte). Probado: sin los grupos, el paso marca el archivo de 547 kB y termina con error.

## Redux

El store (`src/store/`) guarda dos cosas: **los filtros de la interfaz** (el slice `filtros`) y **la caché de RTK Query** con las respuestas REST. Los datos de la API no se copian al slice; los préstamos y los prestatarios (GraphQL) viven en la caché de Apollo.

| Pieza | Qué hace |
| :--- | :--- |
| `filtrosSlice.js` | `generoId` (el género del catálogo), `busqueda` y `estadoPrestamos` (`todos`, `alDia` o `atrasados`). Los reducers devuelven un estado nuevo; un estado de préstamos desconocido no cambia nada |
| `selectores.js` | `seleccionarLibrosFiltrados(estado, libros)` busca en el título y el autor sin importar mayúsculas ni tildes; `seleccionarPrestamosFiltrados(estado, prestamos)` filtra por el estado elegido usando el `estado` que calcula la API (con `estadoPrestamo` y su reloj): la interfaz no recalcula fechas, así hay una sola fuente y la app no necesita un reloj propio. Son **memoizados** con `createSelector`: con los mismos datos y el mismo filtro devuelven la misma lista, y una prueba revisa que cambiar otro filtro no los recalcule |
| `api.js` | RTK Query: `generos`, `librosDeGenero` (pide `limite=10`), `libro`, `usuarios`, `usuario` y `resumen`, con los hooks `useGenerosQuery`, `useLibrosDeGeneroQuery`, etc. Cada uno acepta `simular` para el modo demostración |
| `esquemas.js` | Un validador por respuesta, en el formato de [Standard Schema](https://standardschema.dev) |

### Validación de las respuestas

Cada endpoint declara un `responseSchema`. Los validadores están escritos a mano con `services/validacion.js` (sin zod ni otra dependencia) y tienen el formato exacto de Standard Schema: la propiedad `'~standard'` con `version: 1`, `vendor: 'biblioteca'` y `validate`, que devuelve `{ value }` (la misma respuesta) o `{ issues }`. Revisan, por ejemplo, que el ISBN sea un ISBN-13 válido, que lleguen 10 libros como máximo y que el tipo de usuario sea uno de los tres.

**Por qué no en `transformResponse`:** si `transformResponse` lanza un error, RTK Query lo trata como no manejado. Lo escribe con `console.error` (también en producción) y la vista recibe un error genérico con el stack en vez del tipo de la tabla de mensajes. En cambio, una falla del `responseSchema` pasa a `catchSchemaFailure`, que la convierte en `{ tipo: 'respuesta', mensaje }`, igual que los otros errores, y `onSchemaFailure` la registra **una sola vez** con `registrarErrorApi`. Las pruebas comprueban que no hay `console.error`.

**La validación no se salta en producción:** `skipSchemaValidation` queda en su valor por defecto (validar siempre). Una prueba carga el build de producción de RTK (`NODE_ENV=production`) y comprueba que una respuesta con otra forma sigue llegando como error de tipo `respuesta`.

### Caché

- **Una petición por recurso:** dos componentes que piden el mismo género comparten una sola petición, y volver a un género ya visto responde desde la caché.
- **`isLoading` frente a `isFetching`:** `isLoading` solo es verdadero en la primera carga (sin datos todavía, muestra el esqueleto). Al cambiar de género, `isFetching` es verdadero mientras `data` conserva los libros anteriores, para mostrar "Actualizando…" sin vaciar la vista. `currentData` distingue si los datos son del género pedido.
- **`keepUnusedDataFor: 300`** (5 minutos; el valor por defecto de RTK Query es 60 segundos). La biblioteca es de solo lectura y cada respuesta pesa pocos kB (10 libros como máximo), así que conviene que volver al catálogo o a un género ya visto responda al tiro, sin otra petición ni esqueleto de carga. Pasados los 5 minutos sin que ninguna vista los use, los datos se borran y la memoria no crece con la sesión. Una prueba con temporizadores falsos comprueba que siguen a los 299 s y se borran a los 300 s.
- **Un store nuevo por prueba**, para que la caché de una prueba no responda en la siguiente.
- **Al salir de una vista no se aborta la petición; su respuesta se reutiliza.** El punto 8 del feedback de la formativa S4 pidió cancelar las peticiones pendientes al salir de una vista, y en S5 a S8 se hizo con un `AbortController` en el *cleanup* del hook REST. Con RTK Query cambia el enfoque: al desmontarse, el componente solo cancela su suscripción y la petición termina igual. La respuesta queda en la caché (`keepUnusedDataFor`), así que si la persona vuelve a la vista dentro de 5 minutos la ve al tiro, sin otra petición. Lo que buscaba el punto 8 sigue cubierto: un componente desmontado no recibe datos ni muestra errores, cada género tiene su propia entrada en la caché (una respuesta tardía no pisa la de otro) y una falla sin nadie suscrito no aparece en pantalla. Una prueba retiene la petición, desmonta la vista, comprueba que la señal no se abortó y que, al volver, los datos están sin una segunda petición. `baseQueryRest` igual trata un `abort()` explícito como `cancelada`, sin registrarlo como falla.

### El género en la URL, sin ciclos

`useGeneroEnUrl()` (`src/hooks/`) mantiene el género igual en Redux y en `?genero=`:

- **La persona elige un género:** el mismo manejador despacha `generoElegido` y actualiza la URL sobre una copia de los parámetros (`conParametro`, heredado de S7), así que conserva los demás (por ejemplo, `?simular=`).
- **La URL cambia por fuera** (carga, recarga, atrás y adelante): un solo efecto despacha, y solo si el género del store es distinto.

El efecto depende solo de la URL y lee el store en el momento (`store.getState()`). Si dependiera del género del store, correría entre el despacho y la actualización de la URL y devolvería el género anterior: un ciclo. Las pruebas cuentan los despachos: uno por cada elección, uno al cargar con `?genero=`, ninguno si el store ya lo tiene y uno en cada atrás o adelante. Otra prueba lee el store dentro del manejador y comprueba que el género ya cambió antes que la URL.

## API REST simulada

MSW atiende la API en el navegador (Service Worker) y en Jest (Node) con **los mismos handlers** (`src/mocks/handlers/rest.js`). REST entrega los listados y los números; quién tiene cada libro y los préstamos de cada usuario llegan por GraphQL.

| Ruta | Respuesta |
| :--- | :--- |
| `GET /api/generos` | Los géneros con su `totalLibros` |
| `GET /api/libros?genero=…&limite=…` | `{ total, libros }`: los libros del género por título, **como máximo 10**, cada uno con su `generoId` y con `copiasTotales`, `copiasPrestadas` y `copiasDisponibles` (calculadas con `resumenCopias`). `total` cuenta todos los del género, para avisar que hay más. Sin género, 400; un género que no existe, 404 |
| `GET /api/libros/:id` | Un libro, con los mismos campos que en la lista, incluido su `generoId` (404 si no existe). Una prueba recorre todos los libros y comprueba que su `generoId` existe en `/api/generos` |
| `GET /api/usuarios` | Los usuarios por nombre, con `prestamosSinDevolver` y `prestamosAtrasados` |
| `GET /api/usuarios/:id` | Un usuario, con los mismos campos que en la lista (404 si no existe) |
| `GET /api/resumen` | Los totales de la biblioteca y la `fecha` de hoy que usa el mock |

**El límite de 10 lo aplica el servidor**, a partir del `limite` de la URL (`request.url`): si se piden 50, llegan 10; si falta, no es un número o es 0, también 10. Una prueba revisa que el handler lea el género y el límite de la URL que recibe.

**Modo demostración:** `?simular=servidor`, `red` o `forma` en cualquier ruta provoca un 500, una falla de red o una respuesta con forma inesperada, para mostrar cada mensaje desde la interfaz.

### Fechas relativas

Las fechas de los préstamos **no son fijas**: con fechas fijas, el día en que se revise la app todos los préstamos saldrían atrasados. En `src/mocks/datos/biblioteca.js` cada préstamo guarda días respecto de hoy (`prestado: -20, vence: -6, devuelto: null` es "prestado hace 20 días, venció hace 6 y no ha vuelto"), y `biblioteca(ahora)` los convierte en fechas `YYYY-MM-DD` con `sumarDias` desde `hoyEnChile(ahora)`. Quién decide "ahora":

| Dónde | Reloj |
| :--- | :--- |
| La app (`src/mocks/browser.js`) | El real del navegador |
| Jest (`src/mocks/node.js`) | `AHORA_PRUEBAS`, el 11-12-2030 al mediodía en Chile |
| Cypress (`cypress/support/e2e.js`) | `cy.clock` con la misma fecha (`cypress/fixtures/reloj.json`). Solo fija `Date`: los temporizadores de MSW, RTK Query y Apollo siguen reales. La prueba de humo revisa que `api/resumen` responda esa fecha, y falla si se quita `cy.clock` |

Una prueba arma los datos con tres relojes distintos y comprueba que cada préstamo quede en el mismo estado.

**Los datos demuestran cada requisito**, y una prueba revisa que existan con el reloj de las pruebas: Fantasía tiene 13 libros (para mostrar el límite de 10 y el aviso) y Teatro ninguno; *Cien años de soledad* tiene sus 2 copias prestadas y otros libros no tienen préstamos; María José Fuentes tiene préstamos activos, atrasados y devueltos, e Ignacio Vega ninguno; un préstamo vence hoy (sigue activo) y otros se devolvieron con atraso. Otra prueba valida los datos: ids únicos, ISBN-13 válidos y distintos (prefijo de Chile, 978-956), referencias que existen, fechas coherentes y ningún libro con más préstamos sin devolver que copias.

## API GraphQL simulada y Apollo

GraphQL entrega **los datos relacionados**, que en REST pedirían varias peticiones. Los handlers (`src/mocks/handlers/graphql.js`) usan los mismos datos y el mismo reloj que REST.

| Consulta | Respuesta |
| :--- | :--- |
| `PrestamosDeUsuario(id)` | RF1: el usuario con sus préstamos, del más reciente al más antiguo. Cada préstamo trae su `estado`, sus fechas y el libro (título, autor e ISBN) |
| `PrestatariosDeLibro(id)` | RF2: el libro con sus copias y `prestamosActivos`, quién tiene cada copia prestada, del que vence primero al último |

- **Las mismas reglas que REST:** las copias salen de `resumenCopias` y el estado de cada préstamo de `estadoPrestamo`, con el reloj del mock. La prueba cruzada lo comprueba libro por libro: las copias son iguales en REST y en GraphQL, cada prestatario está entre los préstamos sin devolver de ese libro, con sus fechas y su estado, y los contadores de cada usuario en REST coinciden con sus préstamos en GraphQL.
- **Un inexistente es `null`**, con un 200 (GraphQL no responde 404). `interpretar.js` lo traduce a `no-encontrado`, sin Reintentar.
- **`__typename` e `id` en cada objeto**, porque Apollo normaliza su caché por `Tipo:id`. Una prueba recorre las respuestas de todos los usuarios y todos los libros y comprueba que cada objeto tiene `__typename` e `id`, y que el mismo `Tipo:id` trae siempre los mismos valores (dos copias del mismo registro no pueden contradecirse en la caché). Otra comprueba que los datos tienen `id` únicos dentro de cada tipo.
- **Validación:** `interpretarUsuarioConPrestamos` e `interpretarLibroConPrestatarios` revisan la forma con las mismas reglas que REST: fechas sin hora, ISBN-13, tipo de usuario, que un préstamo esté `devuelto` si y solo si tiene fecha de devolución, y que las copias prestadas sean tantas como los prestatarios. Una forma inesperada es un error de tipo `respuesta`.
- **Errores:** `errores.js` (heredado de S8 con sus pruebas) traduce los errores de Apollo a la tabla de mensajes. Cada error nuevo se registra una sola vez.
- **Un cliente Apollo nuevo por prueba** (`test/envoltorio.jsx`). Una prueba muestra por qué: un cliente ya usado responde desde su caché, sin pedir nada.

**Decisión: el filtro por estado de los préstamos va en Redux, no en GraphQL.** El plan proponía que `PrestamosDeUsuario` recibiera el estado como argumento. Se descartó: la consulta trae todos los préstamos del usuario, con su `estado`, y el filtro "Todos, Al día o Atrasados" es `filtros.estadoPrestamos` con el selector memoizado `seleccionarPrestamosFiltrados`. Así cambiar el filtro no hace otra petición ni crea otra entrada en la caché de Apollo, la lista de un usuario es pequeña, y el filtro queda en el estado compartido de la interfaz, que es lo que pide el criterio de Redux.

Los hooks `usePrestamosDeUsuario(id, { simular })` y `usePrestatariosDeLibro(id, { simular })` devuelven `{ datos, error, cargando, actualizando, recargar }`, igual que en S8.

### Modo demostración en Apollo

Se mantiene la solución de S8. Con `?simular=graphql`, el hook envía el encabezado `x-simular: graphql` y el mock responde con `errors`; además usa `fetchPolicy: 'network-only'`, para que la caché no tape el error simulado con datos guardados. La prueba está desde el inicio: con el usuario ya en la caché, montar la vista en modo demostración igual pide y muestra el error.

**Lo que agregó B6:** una prueba nueva encontró un caso que S8 no cubría. Si el modo demostración se activa con los datos ya a la vista, el componente no se vuelve a montar, y Apollo no pide de nuevo cuando solo cambian `context` y `fetchPolicy`, así que seguía mostrando los datos guardados. Ahora, en modo demostración, el hook agrega la variable `simular`, que convierte la petición en otra consulta. Como la consulta no la declara, no cambia dónde guarda Apollo los datos en su caché, y al quitar el modo demostración vuelven los datos guardados sin otra petición.

**La variable `simular` sin declarar:** la consulta no declara `$simular`, a propósito. Existe solo para que Apollo trate el modo demostración como otra consulta y vuelva a pedir. El mock no la lee (lee el encabezado), y **en uso normal no se envía**: el hook solo la agrega con `?simular=graphql`. Una prueba comprueba que sin modo demostración no se envía el encabezado, y el comentario del hook lo explica.

## Cobertura unitaria

`npm run test:coverage` mide **todo `src/`**, también los archivos que ninguna prueba importa, y exige **90 %** en sentencias, ramas, funciones y líneas (`coverageThreshold` en `jest.config.js`; la instrucción pide 70 %). Hoy está en **100 %** en las cuatro (546 sentencias, 354 ramas, 218 funciones, 431 líneas). No hay comentarios `istanbul ignore`: lo único que no se mide son las 4 exclusiones de `collectCoverageFrom`.

| Exclusión | Por qué | Qué lo cubre |
| :--- | :--- | :--- |
| `src/**/*.test.{js,jsx}` | Son las pruebas, no el código de la app | — |
| `src/main.jsx` | Es el punto de entrada del navegador: una línea que llama a `iniciarAplicacion` con el `#root` de `index.html` | Toda la lógica está en `src/arranque.jsx`, medido al 100 % (inicio, falla del arranque y registro). Cypress carga `main.jsx` en cada prueba, y cuenta en la cobertura E2E |
| `src/mocks/browser.js` | Crea el worker de MSW con `setupWorker`, que necesita un Service Worker; jsdom no lo tiene | Usa los mismos handlers (`crearHandlers`) que las pruebas de Jest con `msw/node` (`src/mocks/node.js`), medidos al 100 %. En el navegador lo ejercitan Cypress y el recorrido manual |
| `src/config/entorno.js` | Lee `import.meta.env` (Vite), que Jest no entiende. Solo tiene lecturas, sin lógica | En Jest se cambia por `test/entorno.jest.js` (`moduleNameMapper`). Lo que se calcula con esos valores (`resolverBaseApi`, `rutaBaseRouter`) está en funciones con prueba que los reciben. Cuenta en la cobertura E2E |

**El umbral corta (comprobado el 15-12-2026, paso B10):** se agregó un archivo temporal con funciones sin pruebas y se borró después.

| Funciones sin prueba | Sentencias | Ramas | `npm run test:coverage` |
| :-: | :-: | :-: | :-: |
| 120 | 60,26 % | 59,59 % | Falla (salida 1) |
| 21 | 89,65 % | 89,39 % | Falla (salida 1): basta con quedar bajo el 90 % en una métrica |
| 18 | 91 % | 90,76 % | Pasa (salida 0) |
| Sin el archivo | 100 % | 100 % | Pasa (salida 0) |

## Pruebas E2E y matriz de requisitos

Seis flujos de Cypress (`cypress/e2e/`), más la prueba de humo, sobre el build de producción con MSW en el navegador. Las reglas son las de S7 y S8:

- sin `cy.wait(ms)` ni `cy.intercept` (el lint lo impide);
- `console.error` hace fallar la prueba;
- se busca con Testing Library, y `data-testid` solo en lo que se repite;
- el reloj queda fijo con `cy.clock` en el día de `cypress/fixtures/reloj.json` (11-12-2030), el mismo de Jest.

Los fixtures (`catalogo-fantasia.json`, `usuario-con-prestamos.json` y `libro-agotado.json`) están **escritos a mano** con los valores que debe ver la persona, sin importar nada de `src/`.

| # | Archivo | Qué hace la persona |
| :-: | :--- | :--- |
| 1 | `01-catalogo.cy.js` | Inicio, Catálogo, Fantasía: 10 tarjetas con título, autor, ISBN, año y copias, y el aviso "Mostrando 10 de 13 libros". Ve el libro agotado, busca "tolkien" (4), una búsqueda sin resultados y elige Teatro (vacío) |
| 2 | `02-libro.cy.js` | Abre *Cien años de soledad* desde su tarjeta: el género, "0 de 2 disponibles" y quién lo tiene, con tipo, fechas y estado. Abre a una de esas personas |
| 3 | `03-usuarios.cy.js` | Personas, María José Fuentes: sus 4 préstamos con título, autor, ISBN, las tres fechas y el estado. Revisa el conteo de cada opción del filtro ("Todos (4)", "Al día (1)", "Atrasados (1)"), filtra Atrasados, Al día y Todos, y abre a Ignacio Vega, sin préstamos |
| 4 | `04-estado.cy.js` | Elige Poesía, va a Personas y vuelve por el menú. Recarga el catálogo, recarga un libro y usa "Volver al catálogo". Atrás y adelante |
| 5 | `05-errores.cy.js` | Modo demostración con el servicio caído: Reintentar (vuelve a pedir y vuelve a fallar) y salir del modo. Después GraphQL caído en un libro (error aislado), un libro que no existe (sin Reintentar) y una ruta que no existe |
| 6 | `06-movil.cy.js` | En un iPhone X (375 × 812): el menú usable (44 px), el catálogo en una columna, las tablas como tarjetas con sus etiquetas y sin desplazamiento horizontal en las 5 vistas |

**Cada flujo falla si se rompe lo que comprueba** (B11, cada cambio deshecho después):

| Cambio a propósito | Flujo que falla |
| :--- | :--- |
| El límite de libros por género sube a 11 | 1 |
| Las copias muestran las prestadas en vez de las disponibles | 2 |
| "Atrasados" muestra los préstamos al día | 3 |
| "Volver al catálogo" sin el género | 4 |
| `MensajeEstado` sin el botón Reintentar | 5 |
| Las celdas sin su etiqueta en móvil | 6 |
| La etiqueta de móvil visible en escritorio | 2 |

### Matriz de requisitos

| Requisito | Flujo E2E | Pruebas unitarias y de integración (Jest) |
| :--- | :-: | :--- |
| **RF1:** los usuarios y sus préstamos con título, autor, ISBN, fecha de préstamo y de devolución | 3 | `pages/flujos.test.jsx`, `components/componentes.test.jsx` (`ListaPrestamos`), `mocks/handlers/graphql.test.js`, `graphql/interpretar.test.js` |
| **RF1:** un préstamo atrasado (el día que vence no cuenta) y el filtro por estado (Todos, Al día y Atrasados, con su conteo) | 3 | `dominio/prestamos.test.js` (mañana, hoy y ayer en Chile), `store/selectores.test.js` (filtro y `contarPorFiltro`), `components/componentes.test.jsx` (`FiltroEstado`), `pages/flujos.test.jsx`, `mocks/handlers/graphql.test.js` |
| **RF1:** una persona sin préstamos | 3 | `pages/flujos.test.jsx` (Ignacio Vega) |
| **RF2:** el filtro por género | 1 | `hooks/useGeneroEnUrl.test.jsx`, `store/filtrosSlice.test.js`, `store/endpoints.test.jsx`, `pages/flujos.test.jsx` |
| **RF2:** como máximo 10 libros por género, con su aviso | 1 | `mocks/handlers/rest.test.js` (el límite en `request.url`), `store/esquemas.test.js` (más de 10 se rechaza), `store/endpoints.test.jsx`, `components/componentes.test.jsx` (`AvisoLimite`) |
| **RF2:** un género sin libros | 1 | `components/componentes.test.jsx` (`CatalogoGenero`), `pages/flujos.test.jsx` (Teatro) |
| **RF2:** las copias prestadas y disponibles | 1 y 2 | `dominio/copias.test.js`, `utils/formato.test.js`, `mocks/handlers/rest.test.js`, `mocks/handlers/graphql.test.js` |
| **RF2:** el detalle de un libro y quién lo tiene | 2 | `mocks/handlers/graphql.test.js`, `components/componentes.test.jsx` (`ListaPrestatarios`), `pages/escenarios.test.jsx` |
| **Redux y React Router:** el género se conserva al navegar y al recargar, también con "Volver al catálogo" | 4 | `hooks/useGeneroEnUrl.test.jsx`, `pages/escenarios.test.jsx` (recarga y "Volver al catálogo"), `pages/rutas.test.jsx` |
| **REST y GraphQL con errores:** mensajes sin lenguaje técnico, Reintentar y fallas aisladas | 5 | `store/api.test.js`, `hooks/useConsultaGraphql.test.js`, `components/molecules/MensajeEstado.test.jsx`, `pages/flujos.test.jsx`, `pages/inicio.test.jsx` |
| **Diseño responsivo con Tailwind** | 6 | `components/componentes.test.jsx` (los roles de la tabla), `components/convenciones.test.jsx`; la revisión visual de B7 |
| **Solo lectura, sin inicio de sesión** | Todos | La API simulada solo tiene rutas `GET` y consultas GraphQL (`mocks/handlers/`), sin formularios que escriban |

**Navegadores (15-12-2026):** los 7 archivos (8 pruebas) pasan en Chrome 158 y en Electron 150, sin reintentos (`CYPRESS_RETRIES=0`).

## Integración continua (GitHub Actions)

`.github/workflows/pruebas.yml` corre en cada push y pull request. **Cada prueba de Cypress corre una sola vez:**

| Trabajo | Qué hace | Artefactos |
| :--- | :--- | :--- |
| Lint y Jest con cobertura | `npm run lint` (sin advertencias) y `npm run test:coverage` (umbral del 90 %) | `cobertura-unitaria` (`coverage/unit/`) |
| Cypress, 6 flujos y cobertura E2E (Chrome) | `npm run build:e2e`, `vite preview` y los 6 flujos (`cypress/e2e/0[1-6]-*.cy.js`). Después, `npm run cobertura:e2e`: el reporte y el umbral del 60 % | `cobertura-e2e` (`coverage/e2e/`); las capturas, si algo falla |
| Build de producción y prueba de humo | `npm run build`, la prueba de humo sobre ese build (el que se publica), y dos comprobaciones: sin `__coverage__` y ningún `.js` de más de 500 kB | Las capturas, si algo falla |

- **Un reintento, visible.** Cypress reintenta una vez una prueba fallida (`retries.runMode: 1`), por si la máquina de GitHub tiene un momento lento. La salida muestra cada intento ("Attempt 1 of 2") y, además, `cypress.config.js` deja un aviso de GitHub (`::warning`) por cada prueba que necesitó más de un intento: queda en el resumen de la corrida aunque termine en verde. Se probó con una prueba temporal que fallaba a propósito en el primer intento.
- **Ningún paso usa `continue-on-error`:** si algo falla, el trabajo queda en rojo. Los artefactos se suben con `if: always()`, para poder revisar el reporte también cuando el umbral corta.
- Localmente, `npm run e2e:cobertura` corre además la prueba de humo; da la misma cobertura que los 6 flujos solos (91,72 % de sentencias con los 6 flujos, comprobado el 15-12-2026).

## Cobertura de las pruebas E2E

La instrucción pide una cobertura E2E superior al 50 %. Contar pruebas no la demuestra, así que se mide: qué porcentaje del código de la app (`src/`, sin el backend simulado de `src/mocks/`) ejecutan las pruebas de Cypress.

**Cómo funciona `npm run e2e:cobertura`:**

1. **`npm run build:e2e`** (`scripts/build-e2e.js`) hace el mismo build de producción, pero activa `COBERTURA`. Con esa variable, `vite.config.js` agrega el plugin `coberturaIstanbul`, que pasa cada archivo de `src/` por `istanbul-lib-instrument`: le agrega un contador por sentencia, rama y función, guardados en `window.__coverage__`.
   - Instrumenta **el código original, antes de que React compile el JSX** (`enforce: 'pre'`). Así las líneas del reporte son las del código fuente.
   - Solo toma los archivos de la carpeta `src/` de este proyecto: también hay carpetas `src` dentro de `node_modules`, y una primera versión que buscaba cualquier `/src/` las instrumentaba.
2. **Cypress** corre las pruebas contra ese build. `cypress/support/cobertura.js` guarda el `window.__coverage__` de cada página que carga la app (también después de `cy.visit` o `cy.reload`, que empiezan con los contadores en cero) y, al terminar cada prueba, lo envía a la tarea `juntarCobertura` de `cypress.config.js`, que suma todo en `.nyc_output/out.json`.
3. **`npm run cobertura:e2e`** (`scripts/cobertura-e2e.js`) genera el reporte con `nyc` en `coverage/e2e/` y aplica el umbral del 60 % (sentencias, funciones y líneas). Con `all: true` (`.nycrc.json`), **los archivos de `src/` que ninguna página cargó cuentan con 0 %**: un archivo sin usar baja el porcentaje en vez de quedar fuera del cálculo. **Corrección en B11:** en B1 esto se probó con un archivo `.js` temporal. Al revisar los totales en B11 se vio que los componentes `.jsx` sin cargar quedaban fuera: con la caché de instrumentación y `--silent`, nyc los omitía, y `"cache": false` en `.nycrc.json` no lo evitaba. El script ahora llama a nyc con `--no-cache`. Se comprobó con un componente `.jsx` temporal: apareció con 0 % y el total subió de 431 a 433 sentencias. Hasta B10, las cifras E2E parciales estaban infladas por este error (por ejemplo, con la prueba de humo y el flujo 1, 66,57 % en vez de 55,91 %). La corrida completa no cambió, porque visita todas las páginas.

**Comprobado:**

- Con un archivo temporal que nada importaba, el reporte lo mostró con 0 % y el porcentaje total bajó; al borrarlo, desapareció del reporte. En B1 fue un `.js`; en B11, un componente `.jsx`, después de corregir el script.
- El umbral corta: con un umbral por encima del valor medido (61 % frente a 60,86 %), `nyc check-coverage` terminó con el código 1, y con el 60 % terminó con 0.
- El build normal (`npm run build`) no contiene `__coverage__`. El trabajo "Build de producción y prueba de humo" de GitHub Actions lo revisa en cada push: hace el build y falla si encuentra `__coverage__` en `dist/`. Se probó la comprobación en los dos sentidos: pasa con `npm run build` y falla con `npm run build:e2e`.

**Resultado (15-12-2026, paso B11):** con la prueba de humo y los 6 flujos, `npm run e2e:cobertura` pasa el umbral:

| Métrica | Cobertura E2E | Umbral |
| :--- | :-: | :-: |
| Sentencias | 91,64 % (395 de 431) | 60 % |
| Ramas | 86,47 % (275 de 318) | Sin umbral |
| Funciones | 97,5 % (156 de 160) | 60 % |
| Líneas | 92,35 % (326 de 353) | 60 % |

Lo que las E2E no recorren, a propósito: la falla del arranque (`arranque.jsx`, `FallaArranque.jsx`: haría falta romper MSW en el navegador), los errores de red y de forma de `clienteRest.js` y la lectura de cada código de error de GraphQL (`graphql/errores.js`). Todo eso está al 100 % en Jest.

**El umbral E2E también corta (B11),** con el mismo build instrumentado:

| Pruebas de Cypress | Sentencias | `npm run cobertura:e2e` |
| :--- | :-: | :-: |
| Solo la de humo | 36,42 % | Falla (salida 1) |
| Humo y flujo 1 | 55,91 % | Falla (salida 1) |
| Humo y los 6 flujos | 91,64 % | Pasa (salida 0) |

(La cifra del paso B8, 37,5 %, estaba inflada por el error de nyc con los `.jsx` que se corrigió en B11.)

**Por qué no se usaron los plugins habituales:**

- **`@cypress/code-coverage`** exige como dependencias webpack, `babel-loader` y `@babel/core` 7, y este proyecto usa Babel 8 (para Jest). npm no lo instala (`ERESOLVE`). Forzarlo con `--legacy-peer-deps` obligaría a instalar siempre así, también en CI, y escondería otros conflictos reales. Su trabajo en Cypress (guardar `window.__coverage__` y sumarlo) son las pocas líneas de `cypress/support/cobertura.js` y de la tarea `juntarCobertura`.
- **`vite-plugin-istanbul`** se instala, pero daba números falsos: instrumenta el código **después** de que React compila el JSX y, al volver a las líneas originales con el source map, perdía sentencias. `App.jsx` salía con 0 % aunque se mostraba en pantalla. Tampoco se puede hacer que instrumente antes: arma su propio source map con un parser sin JSX, y el build falla.
