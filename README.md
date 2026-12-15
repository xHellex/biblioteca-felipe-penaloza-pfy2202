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
```
