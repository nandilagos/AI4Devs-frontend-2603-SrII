# Plan General — Vista Kanban de Posición (TDD con Jest + Playwright)

## Objetivo
Crear la página `/position/:id` con tablero Kanban de candidatos por etapas de entrevista, con drag & drop para mover candidatos. Desarrollo guiado por TDD con dos niveles de testing.

## Estrategia de Testing

### Pirámide de Tests

```
        ╱  E2E (Playwright)  ╲       → Flujos completos del usuario
       ╱─────────────────────────╲
      ╱  Integration (Jest + RTL)  ╲  → Componentes con mocks de API
     ╱───────────────────────────────╲
    ╱     Unit Tests (Jest)            ╲ → Servicios, lógica pura, helpers
   ╱─────────────────────────────────────╲
```

| Nivel | Herramienta | Qué testea | Ubicación |
|-------|------------|------------|-----------|
| **Unit** | Jest | Servicio API (fetch mockeado), lógica de agrupación, renderizado de score | `src/**/__tests__/*.test.ts(x)` |
| **Integration** | Jest + React Testing Library | Componentes renderizados con mocks, interacciones de usuario, navegación | `src/**/__tests__/*.test.tsx` |
| **E2E** | Playwright | Flujo completo: navegar desde Positions → ver Kanban → drag & drop → verificar persistencia | `e2e/*.spec.ts` |

### Ciclo TDD por Etapa
1. **RED:** Escribir tests (Jest unit/integration). Deben fallar.
2. **GREEN:** Implementar el código mínimo para que pasen.
3. **REFACTOR:** Mejorar el código manteniendo tests en verde.
4. **E2E:** Al final de cada etapa relevante, agregar test Playwright que valide el flujo de usuario.

## Diseño de Referencia
- Título de la posición en la parte superior con flecha de retorno ←
- Columnas horizontales por fase del proceso de entrevista
- Tarjetas de candidatos con nombre y puntuación (bolitas verdes ●)
- Drag & drop entre columnas para mover candidatos
- Responsive: columnas verticales en móvil

## Arquitectura Técnica

### Endpoints del Backend (ya existentes)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/position/:id/interviewflow` | Nombre de la posición + etapas del flujo |
| GET | `/position/:id/candidates` | Candidatos con etapa actual y puntuación |
| PUT | `/candidates/:id` | Actualizar etapa de un candidato |

### Stack
- React 18, react-router-dom v6, react-bootstrap, TypeScript
- `@hello-pangea/dnd` (drag & drop)
- Jest + @testing-library/react (unit + integration)
- Playwright (E2E)
- API en `http://localhost:3010`

## Etapas de Implementación

| Etapa | Archivo | Jest Tests | Playwright Tests |
|-------|---------|-----------|-----------------|
| 1 | `01-ETAPA-SETUP-Y-TESTING.md` | Setup Jest + Playwright, test navegación Positions | E2E: clic "Ver proceso" navega |
| 2 | `02-ETAPA-SERVICIO-API.md` | 9 tests unitarios del servicio | — |
| 3 | `03-ETAPA-COMPONENTE-KANBAN.md` | Tests de CandidateCard, KanbanColumn, PositionDetail | E2E: página carga y muestra columnas y candidatos |
| 4 | `04-ETAPA-DRAG-AND-DROP.md` | Tests de atributos DnD, integración | E2E: arrastrar tarjeta entre columnas |
| 5 | `05-ETAPA-ESTILOS-Y-RESPONSIVE.md` | Test de clases CSS | E2E: verificar responsive móvil |

## Archivos que se Crean/Modifican

### Tests — Jest (unit + integration)
- `frontend/src/setupTests.ts`
- `frontend/src/services/__tests__/positionService.test.ts`
- `frontend/src/components/__tests__/CandidateCard.test.tsx`
- `frontend/src/components/__tests__/KanbanColumn.test.tsx`
- `frontend/src/components/__tests__/PositionDetail.test.tsx`
- `frontend/src/components/__tests__/Positions.test.tsx`

### Tests — Playwright (E2E)
- `frontend/e2e/position-navigation.spec.ts`
- `frontend/e2e/kanban-board.spec.ts`
- `frontend/e2e/drag-and-drop.spec.ts`
- `frontend/playwright.config.ts`

### Implementación
- `frontend/src/services/positionService.ts`
- `frontend/src/components/PositionDetail.tsx`
- `frontend/src/components/CandidateCard.tsx`
- `frontend/src/components/KanbanColumn.tsx`
- `frontend/src/styles/kanban.css`

### Modificados
- `frontend/package.json` — dependencias + scripts
- `frontend/src/App.js` — ruta `/position/:id`
- `frontend/src/components/Positions.tsx` — ids + navegación

## Comandos de Testing

```bash
# Jest — unit + integration
cd frontend
npx react-scripts test --watchAll=false

# Jest — archivo específico
npx react-scripts test --watchAll=false --testPathPattern="positionService"

# Playwright — E2E (requiere backend + frontend corriendo)
npx playwright test

# Playwright — con UI
npx playwright test --ui

# Playwright — archivo específico
npx playwright test e2e/kanban-board.spec.ts
```
