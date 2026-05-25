# Claude - Claude Code

## Iteración 1 — Exploración del Proyecto

### Prompt del usuario
> Eres un desarrollador experto frontend y react. Trabajaremos en este proyecto https://github.com/nandilagos/AI4Devs-frontend-2603-SrII

### Respuesta (resumen)
Se clonó el repositorio y se exploró la estructura completa del proyecto. Se identificó:

- **Stack:** React 18 + TypeScript (parcial) + react-router-dom v6 + react-bootstrap
- **Páginas existentes:** Dashboard (`/`), Añadir Candidato (`/add-candidate`), Posiciones (`/positions`)
- **Backend:** Express + Prisma en puerto 3010 con endpoints para candidatos y posiciones
- **Observaciones:** `App.tsx` no se usa (la app arranca desde `App.js`), Positions usa datos mock, falta vista de candidatos por posición

---

## Iteración 2 — Definición de la Tarea

### Prompt del usuario
> Trabajaremos en la siguiente tarea:
> Historia de usuario: En LTI ya tenemos la funcionalidad para listar las diferentes posiciones requeridas por la empresa. Está disponible en una pagina "positions" que muestra una lista de tarjetas que describen cada posición. Cuenta con filtros para poder buscar por texto, fecha límite, estado y manager responsable. El diseño se encuentra en https://media1-production-mightynetworks.imgix.net/asset/75d1610b-804e-4b80-b82e-f0a812a66d1b/1718804691954.png?ixlib=rails-4.3.1&fm=jpg&q=75&auto=format&w=4096&h=4096&fit=max
> Queremos que al hacer clic en el botón "Ver proceso" de cualquiera de las posiciones, nos lleve a la vista de detalle de cada posición, denominada "position".

### Respuesta (resumen)
Se intentó acceder a la imagen de referencia (bloqueada por robots.txt). Se buscaron imágenes de referencia de tableros Kanban de reclutamiento. Se revisaron los endpoints del backend, el schema de Prisma y los controllers para entender la estructura de datos.

---

## Iteración 3 — Imágenes de Referencia + Especificación Completa

### Prompt del usuario
> Ya existe la funcionalidad de listas posiciones. Queremos que al hacer clic en el botón "Ver proceso" de cualquiera de las posiciones, nos lleve a la vista de detalle de cada posición, denominada "position".
> Tu misión en este ejercicio es crear la interfaz "position", una página en la que poder visualizar y gestionar los diferentes candidatos de una posición específica.
> Se ha decidido que la interfaz sea tipo kanban, mostrando los candidatos como tarjetas en diferentes columnas que representan las fases del proceso de contratación, y pudiendo actualizar la fase en la que se encuentra un candidato solo arrastrando su tarjeta. Aquí tienes un ejemplo de interfaz posible:
> Algunos de los requerimientos del equipo de diseño que se pueden ver en el ejemplo son:
>
> * Se debe mostrar el título de la posición en la parte superior, para dar contexto
> * Añadir una flecha a la izquierda del título que permita volver al listado de posiciones
> * Deben mostrarse tantas columnas como fases haya en el proceso
> * La tarjeta de cada candidato/a debe situarse en la fase correspondiente, y debe mostrar su nombre completo y su puntuación media
> * Si es posible, debe mostrarse adecuadamente en móvil (las fases en vertical ocupando todo el ancho)
>
> Algunas observaciones:
>
> * Asume que la página de posiciones la encuentras
> * Asume que existe la estructura global de la página, la cual incluye los elementos comunes como menú superior y footer. Lo que estás creando es el contenido interno de la página.
>
> Para implementar la funcionalidad de la página cuentas con diversos endpoints API que ha preparado el equipo de backend:
>
> GET /positions/:id/interviewFlow
> Este endpoint devuelve información sobre el proceso de contratación para una determinada posición:
> * positionName: Título de la posición
> * `interviewSteps`: id y nombre de las diferentes fases de las que consta el proceso de contratación
>
> ```
> {
>       "positionName": "Senior backend engineer",
>       "interviewFlow": {
>               "id": 1,
>               "description": "Standard development interview process",
>               "interviewSteps": [
>                   { "id": 1, "interviewFlowId": 1, "interviewTypeId": 1, "name": "Initial Screening", "orderIndex": 1 },
>                   { "id": 2, "interviewFlowId": 1, "interviewTypeId": 2, "name": "Technical Interview", "orderIndex": 2 },
>                   { "id": 3, "interviewFlowId": 1, "interviewTypeId": 3, "name": "Manager Interview", "orderIndex": 2 }
>               ]
>           }
>   }
> ```
>
> GET /positions/:id/candidates
> Este endpoint devuelve todos los candidatos en proceso para una determinada posición, es decir, todas las aplicaciones para un determinado `positionID`. Proporciona la siguiente información:
> * `name`: Nombre completo del candidato
> * `current_interview_step`: en qué fase del proceso está el candidato.
> * `score`: La puntuación media del candidato
>
> ```
> [
>       { "fullName": "Jane Smith", "currentInterviewStep": "Technical Interview", "averageScore": 4 },
>       { "fullName": "Carlos García", "currentInterviewStep": "Initial Screening", "averageScore": 0 },
>       { "fullName": "John Doe", "currentInterviewStep": "Manager Interview", "averageScore": 5 }
>  ]
> ```
>
> PUT /candidates/:id/stage
> Este endpoint actualiza la etapa del candidato movido. Permite modificar la fase actual del proceso de entrevista en la que se encuentra un candidato específico, a través del parámetro "new_interview_step" y proporionando el interview_step_id correspondiente a la columna en la cual se encuentra ahora el candidato.
>
> ```
> { "applicationId": "1", "currentInterviewStep": "3" }
> ```
>
> ```
> {
>     "message": "Candidate stage updated successfully",
>      "data": {
>          "id": 1, "positionId": 1, "candidateId": 1,
>          "applicationDate": "2024-06-04T13:34:58.304Z",
>          "currentInterviewStep": 3, "notes": null, "interviews": []
>      }
>  }
> ```
>
> Genera un plan para seguirlo en Claude Code. Genera documentos con cada una de las funcionalidades para seguirlas paso a paso. No asumas nada, pregúntame todo. Los archivos deben ser en extension md para luego correrlos en Claude Code. Divide el problema en etapas

### Respuesta (resumen)
Se generaron 6 documentos Markdown en la carpeta `plan/`:

| Archivo | Contenido |
|---------|-----------|
| `00-PLAN-GENERAL.md` | Visión general, endpoints, stack, tabla de etapas, archivos a crear/modificar |
| `01-ETAPA-SETUP-Y-ROUTING.md` | Instalar `@hello-pangea/dnd`, ruta `/position/:id` en App.js, IDs y navigate en Positions.tsx, placeholder de PositionDetail |
| `02-ETAPA-SERVICIO-API.md` | Crear `positionService.ts` con tipos TypeScript y 3 funciones (getInterviewFlow, getCandidatesByPosition, updateCandidateStage). Documenta la peculiaridad del backend que envuelve la respuesta |
| `03-ETAPA-COMPONENTE-KANBAN.md` | CandidateCard (tarjeta con bolitas verdes), KanbanColumn (columna por fase), PositionDetail (página con carga de datos, agrupación, estados) |
| `04-ETAPA-DRAG-AND-DROP.md` | DragDropContext, Droppable, Draggable. handleDragEnd con optimistic update y rollback |
| `05-ETAPA-ESTILOS-Y-RESPONSIVE.md` | CSS completo (fondo gris, columnas blancas, tarjetas, bolitas, efectos drag, media queries móvil) |

---

## Iteración 4 — Incorporar TDD

### Prompt del usuario
> Modifica el plan para que siga patrones TDD

### Respuesta (resumen)
Se reestructuró todo el plan para seguir el ciclo RED → GREEN → REFACTOR en cada etapa. Se verificó la configuración de testing existente (`@testing-library/react`, `@testing-library/jest-dom`, `react-scripts test`). Se reescribieron los 6 documentos:

- **Etapa 1:** 3 tests Jest de navegación (renderiza posiciones, botones "Ver proceso", navegación con id)
- **Etapa 2:** 9 tests unitarios del servicio API con mock de `global.fetch`
- **Etapa 3:** 5 tests CandidateCard + 3 tests KanbanColumn + 7 tests PositionDetail (con mock de servicios)
- **Etapa 4:** 5 tests de atributos DnD + actualización de tests de Etapa 3 con wrappers DnD
- **Etapa 5:** 3 tests de clases CSS + checklist manual visual

**Total: ~35 tests Jest.**

---

## Iteración 5 — Agregar Playwright

### Prompt del usuario
> Considera la inclusión de jest y playwright para el testing

### Respuesta (resumen)
Se reestructuró el plan con una pirámide de testing de dos niveles:

**Jest + React Testing Library (~35 tests):** Unit tests del servicio API, integration tests de componentes con mocks, verificación de atributos DnD y clases CSS.

**Playwright (~18 tests E2E):** Flujos completos en navegador real:
- `position-navigation.spec.ts` — Navegación entre posiciones y kanban (3 tests)
- `kanban-board.spec.ts` — Carga del tablero, columnas, tarjetas, retorno, estilos, responsive (11 tests)
- `drag-and-drop.spec.ts` — Arrastre real con `page.mouse`, resaltado de columna (4 tests)

Se agregó `playwright.config.ts`, carpeta `e2e/`, scripts `test:e2e` en package.json. Se eliminó archivo viejo `01-ETAPA-SETUP-Y-ROUTING.md`.

**Gran total: ~53 tests.**

---

## Iteración 6 — Prompt para Claude Code

### Prompt del usuario
> Dame el prompt para que Claude code siga el plan. No debe asumir nada, debe preguntarme cualquier necesidad y entre pasos debe preguntarme si deseo continuar ademas de darme un resumen de lo realizado

### Respuesta (resumen)
Se creó `plan/PROMPT-CLAUDE-CODE.md` con un prompt estructurado con 7 reglas:

1. **Leer el plan completo** antes de escribir código
2. **Seguir el orden estricto** de las 5 etapas
3. **TDD estricto** (RED → GREEN → REFACTOR) con salida de tests visible
4. **Pausar entre etapas** con resumen estructurado (archivos, tests, decisiones, problemas) y pregunta explícita de confirmación
5. **Cero asunciones** — preguntar ante ambigüedades, errores, decisiones no documentadas, dependencias extra
6. **Ejecución de tests** — comandos específicos para Jest y Playwright
7. **Formato de resumen** — template markdown con secciones definidas

El prompt inicia pidiendo a Claude Code que lea el plan general, resuma lo que entiende y pregunte dudas antes de escribir código.

### Preguntas realizadas
Ninguna en esta iteración.

---

## Iteración 7 — Ejecución del Plan: Etapa 1 (Setup, Routing y Navegación)

### Prompt del usuario
> Eres un desarrollador frontend senior experto en React, TypeScript y TDD. Vas a implementar una funcionalidad siguiendo un plan detallado documentado en la carpeta `plan/`. [...] Reglas estrictas: 1) Leer el plan completo antes de codificar; 2) Seguir el orden estricto de las 5 etapas; 3) TDD estricto RED → GREEN → REFACTOR mostrando la salida de los tests; 4) Preguntar entre cada etapa con un resumen estructurado; 5) No asumir nada; 6) Comandos de ejecución de tests (Jest y Playwright); 7) Formato de resumen por etapa.

### Respuesta (resumen)
Se leyó `00-PLAN-GENERAL.md` y `01-ETAPA-SETUP-Y-TESTING.md`. Se detectó que `frontend/node_modules` no existía, por lo que la instalación del plan también trajo las dependencias base.

- **Setup:** se instaló `@hello-pangea/dnd`, `playwright`, `@playwright/test` y el navegador chromium. Se corrigieron los scripts de `package.json` (`test`, `test:watch`, `test:e2e`, `test:e2e:ui`), se creó `setupTests.ts`, `playwright.config.ts` y la carpeta `e2e/`.
- **TDD:** 🔴 RED — el test de navegación falló (`mockNavigate` 0 llamadas). 🟢 GREEN — se agregó `id` al tipo/mocks de `Positions.tsx`, `useNavigate` en "Ver proceso", la ruta `/position/:id` en `App.js` y un placeholder de `PositionDetail`.
- **Resultado:** Jest **3/3**. E2E **2 passed + 1 `fixme`** (botón de retorno, diferido a la Etapa 3). La app compila.

### Preguntas realizadas
Ninguna (el setup formaba parte del plan; se procedió directamente).

---

## Iteración 8 — Etapa 3 (Componentes Kanban) + levantar el stack completo

### Prompt del usuario
> continua

### Respuesta (resumen)
TDD de los tres componentes: `CandidateCard` (5), `KanbanColumn` (3) y `PositionDetail` completo (7) — spinner, fetch con `Promise.all`, agrupación por fase, estados y botón de retorno. Jest **27/27** acumulado.

Para ejecutar los E2E hizo falta el backend real, y el entorno difería del plan: Docker apagado, `backend/node_modules` ausente y conflicto en el puerto 5432. Tras las respuestas del usuario, se levantó el stack: `docker-compose up`, `npm install` del backend, `prisma generate` + `migrate deploy`, *seed* (con `--transpile-only` por incompatibilidad `ts-node`/`typescript`), y backend + frontend. E2E **8 passed**.

### Preguntas realizadas
1. **Cómo ejecutar los E2E** (requieren backend) → el usuario eligió *"Yo levanto Docker, tú el resto"*.
2. **Conflicto del puerto 5432** (un PostgreSQL del host lo ocupaba) → el usuario eligió *"Tú liberas el 5432"*.

---

## Iteración 9 — Corrección: posiciones desalineadas con el backend

### Prompt del usuario
> Cuando ingreso a "Junior Android Engineer" me muestra el titulo de Data Scientist y en caso de entrar a Product Manager lanza error

### Respuesta (resumen)
Diagnóstico: la lista `Positions.tsx` seguía usando datos *mock* (ids 1, 2, 3) que no coincidían con las 2 posiciones realmente sembradas (id 1 = Senior Full-Stack Engineer, id 2 = Data Scientist; no existe id 3). Por eso el id 2 mostraba "Data Scientist" y el id 3 daba 404.

Solución (frontend, TDD): se alineó `mockPositions` a las 2 posiciones reales y se hizo `PositionDetail` resiliente — **404 → "Posición no encontrada"** con botón volver, y **flujo sin fases → mensaje informativo**. Jest **38**, E2E **20**.

### Preguntas realizadas
1. **Cómo resolver el desajuste** → el usuario eligió *"Alinear mock + manejo robusto"*.

---

## Iteración 10 — Corrección: los filtros no funcionan

### Prompt del usuario
> En la vista de http://localhost:3000/positions Los filtros no estan funcionando.

### Respuesta (resumen)
Los 4 filtros (título, fecha, estado, manager) eran `Form.Control` decorativos, sin estado ni lógica. Solución con TDD: 6 tests de filtrado → implementación con estado por filtro, `filteredPositions` memoizado con lógica **AND**, `aria-label` en los controles, opciones de estado corregidas y de manager derivadas de los datos, y mensaje "No se encontraron posiciones…". Jest **44**, E2E **23**.

### Preguntas realizadas
1. **Semántica del filtro de fecha (deadline)** → el usuario eligió *"Deadline hasta esa fecha (≤)"*.

---

## Iteración 11 — Corrección: el filtro de fecha (deadline)

### Prompt del usuario
> El filtro de fechas, deadline, no esta funcionando

### Respuesta (resumen)
Se verificó empíricamente (test temporal en navegador) que la **lógica era correcta** (la comparación de strings ISO `YYYY-MM-DD` es cronológica). El problema era de **datos**: ambas posiciones tenían el mismo deadline `2024-12-31` (en el pasado), así que cualquier fecha reciente las incluía a ambas y nada cambiaba.

Solución: deadlines distintos y cercanos (`2026-06-30` y `2026-12-31`), test reforzado para exigir **filtrado parcial**, y +1 E2E que lo demuestra. Jest **44**, E2E **24**.

---

## Iteración 12 — Cambiar el favicon por uno del proyecto

### Prompt del usuario
> Cambia el favicon por uno que tenga que ver con el proyecto

### Respuesta (resumen)
Se tomó como referencia el isotipo del logo real de LTI (dos cuadrados redondeados entrelazados, azul + naranja) y se recreó como **SVG** nítido. Se rasterizó con Playwright/Chromium a PNG (32/192/512) y se construyó un **`favicon.ico`** real (no había ImageMagick). Se actualizaron `index.html` (links de icono, `theme-color`, `description`, `title` LTI) y `manifest.json`. Sin afectar los tests.

---

## Iteración 13 — Revisión de código (/code-review medium)

### Prompt del usuario
> /code-review medium

### Respuesta (resumen)
Revisión con 3 ángulos de búsqueda (línea por línea, comportamiento eliminado, cross-file) + verificación. Se **refutaron 3 falsos positivos** con evidencia del backend (el "stripping" de `positionName`, el supuesto desajuste id/nombre tras refresh, y un supuesto error en la comparación de fechas). Se **confirmaron 3 hallazgos**:

1. Un PUT fallido durante el drag seteaba `error` y, por la guarda `if (error) return`, **reemplazaba todo el tablero** 3 s.
2. `groupCandidatesByStep` **descartaba en silencio** a candidatos cuya etapa no estuviera en el flujo.
3. La detección de **404 era frágil** (dependía de `statusText`, vacío en HTTP/2).

---

## Iteración 14 — Solucionar los 3 errores del review

### Prompt del usuario
> Soluciona los 3 errores

### Respuesta (resumen)
TDD (RED → GREEN) para cada uno:

1. **#1** — Estado separado `updateError` mostrado como aviso *sobre* el tablero (sin reemplazarlo). RED/GREEN verificado por E2E con el PUT interceptado a 500.
2. **#2** — Se calculan los candidatos fuera del flujo y se muestran en un aviso (ya no se pierden en silencio).
3. **#3** — Nueva clase `ApiError` en `positionService` que conserva el `status`; `PositionDetail` detecta `status === 404` (con el texto como respaldo).

**Resultado:** Jest **47/47**, Playwright **25/25**, `tsc` limpio.