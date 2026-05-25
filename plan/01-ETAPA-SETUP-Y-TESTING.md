# Etapa 1 — Setup de Testing, Routing y Navegación (TDD)

## Objetivo
Configurar Jest y Playwright, instalar dependencias, crear la ruta `/position/:id` y hacer que "Ver proceso" navegue. Todo guiado por TDD.

## Pasos

### 1.1 Instalar dependencias

```bash
cd frontend
npm install @hello-pangea/dnd
npm install -D playwright @playwright/test
npx playwright install chromium
```

### 1.2 Corregir script de test en `package.json`

Reemplazar el script `test` y agregar scripts para Playwright:

```json
"scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --watchAll=false",
    "test:watch": "react-scripts test",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "eject": "react-scripts eject"
}
```

### 1.3 Crear `frontend/src/setupTests.ts`

```typescript
import '@testing-library/jest-dom';
```

### 1.4 Crear `frontend/playwright.config.ts`

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    timeout: 30000,
    expect: {
        timeout: 5000,
    },
    fullyParallel: false,
    retries: 0,
    use: {
        baseURL: 'http://localhost:3000',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
    },
    projects: [
        {
            name: 'chromium',
            use: { browserName: 'chromium' },
        },
    ],
    // No arrancamos el servidor automáticamente;
    // se asume que frontend (3000) y backend (3010) ya están corriendo.
    // Si quieres arranque automático, descomenta:
    // webServer: [
    //     { command: 'cd ../backend && npm start', port: 3010, reuseExistingServer: true },
    //     { command: 'npm start', port: 3000, reuseExistingServer: true },
    // ],
});
```

### 1.5 Crear carpeta E2E

```bash
mkdir -p frontend/e2e
```

---

## JEST — TDD: Navegación de Positions

### 1.6 RED — Test Jest de navegación

**Crear:** `frontend/src/components/__tests__/Positions.test.tsx`

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Positions from '../Positions';

// Mock de useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate,
}));

describe('Positions', () => {
    beforeEach(() => {
        mockNavigate.mockClear();
    });

    test('renderiza las tarjetas de posiciones', () => {
        render(
            <MemoryRouter>
                <Positions />
            </MemoryRouter>
        );
        expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        expect(screen.getByText('Junior Android Engineer')).toBeInTheDocument();
        expect(screen.getByText('Product Manager')).toBeInTheDocument();
    });

    test('cada posición tiene un botón "Ver proceso"', () => {
        render(
            <MemoryRouter>
                <Positions />
            </MemoryRouter>
        );
        const buttons = screen.getAllByText('Ver proceso');
        expect(buttons).toHaveLength(3);
    });

    test('clic en "Ver proceso" navega a /position/:id con el id correcto', () => {
        render(
            <MemoryRouter>
                <Positions />
            </MemoryRouter>
        );
        const buttons = screen.getAllByText('Ver proceso');

        fireEvent.click(buttons[0]);
        expect(mockNavigate).toHaveBeenCalledWith('/position/1');

        fireEvent.click(buttons[1]);
        expect(mockNavigate).toHaveBeenCalledWith('/position/2');

        fireEvent.click(buttons[2]);
        expect(mockNavigate).toHaveBeenCalledWith('/position/3');
    });
});
```

**Ejecutar — debe FALLAR (RED):**
```bash
npx react-scripts test --watchAll=false --testPathPattern="Positions.test"
```

### 1.7 GREEN — Implementar cambios en Positions.tsx

**Modificar `frontend/src/components/Positions.tsx`:**

1. Agregar `id: number` al type e IDs a los mocks
2. Importar `useNavigate`, usarlo en el botón "Ver proceso"

### 1.8 Agregar ruta en App.js + placeholder PositionDetail

**Crear placeholder:** `frontend/src/components/PositionDetail.tsx`

```typescript
import React from 'react';
import { useParams } from 'react-router-dom';

const PositionDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    return <div><h2>Detalle de Posición #{id}</h2></div>;
};

export default PositionDetail;
```

**Agregar en `App.js`:**
```jsx
import PositionDetail from './components/PositionDetail';
// ...
<Route path="/position/:id" element={<PositionDetail />} />
```

**Ejecutar — debe PASAR (GREEN).**

---

## PLAYWRIGHT — E2E: Navegación

### 1.9 Test E2E de navegación

**Crear:** `frontend/e2e/position-navigation.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Navegación de Posiciones', () => {

    test('la página de posiciones carga correctamente', async ({ page }) => {
        await page.goto('/positions');
        await expect(page.locator('text=Posiciones')).toBeVisible();
        await expect(page.locator('text=Senior Backend Engineer')).toBeVisible();
        await expect(page.locator('text=Junior Android Engineer')).toBeVisible();
        await expect(page.locator('text=Product Manager')).toBeVisible();
    });

    test('clic en "Ver proceso" navega a la vista de detalle de posición', async ({ page }) => {
        await page.goto('/positions');

        // Hacer clic en el primer botón "Ver proceso"
        const verProcesoButtons = page.getByRole('button', { name: 'Ver proceso' });
        await verProcesoButtons.first().click();

        // Verificar que la URL cambió a /position/:id
        await expect(page).toHaveURL(/\/position\/\d+/);
    });

    test('el botón de retorno vuelve a /positions', async ({ page }) => {
        await page.goto('/position/1');

        // Esperar a que cargue la página
        await page.waitForLoadState('networkidle');

        // Hacer clic en el botón de retorno
        const backButton = page.getByRole('button', { name: /volver|←|back/i });
        await backButton.click();

        // Verificar que volvimos a /positions
        await expect(page).toHaveURL(/\/positions/);
    });
});
```

**Ejecutar (requiere frontend + backend corriendo):**
```bash
npx playwright test e2e/position-navigation.spec.ts
```

**Nota:** El test del botón de retorno fallará hasta la Etapa 3 cuando se implemente PositionDetail completo. Es esperado — lo marcamos como `test.skip` o `test.fixme` hasta entonces:

```typescript
test.fixme('el botón de retorno vuelve a /positions', async ({ page }) => {
    // Se implementará en Etapa 3
});
```

---

## Criterios de Aceptación

### Jest
- [ ] `setupTests.ts` existe y funciona
- [ ] Test: las 3 posiciones se renderizan ✅
- [ ] Test: 3 botones "Ver proceso" existen ✅
- [ ] Test: clic en "Ver proceso" navega a `/position/:id` ✅

### Playwright
- [ ] `playwright.config.ts` configurado
- [ ] E2E: posiciones cargan correctamente ✅
- [ ] E2E: clic "Ver proceso" navega a `/position/:id` ✅
- [ ] E2E: botón retorno (fixme, se completa en Etapa 3)

### General
- [ ] `@hello-pangea/dnd` en `package.json`
- [ ] `@playwright/test` en devDependencies
- [ ] Scripts `test`, `test:e2e` configurados
- [ ] La app compila sin errores
