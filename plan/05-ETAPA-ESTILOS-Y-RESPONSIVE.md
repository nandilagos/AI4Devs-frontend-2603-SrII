# Etapa 5 — Estilos y Responsive (Jest + Playwright E2E)

## Objetivo
Aplicar CSS final según el diseño de referencia. Tests Jest para clases CSS en el DOM. Tests Playwright E2E para verificar responsive y apariencia visual.

---

## JEST — Test de estructura CSS

### 5.1 Test de clases CSS en el render

**Agregar en** `frontend/src/components/__tests__/PositionDetail.test.tsx`:

```typescript
describe('PositionDetail - Estructura CSS', () => {
    beforeEach(() => {
        mockedService.getInterviewFlow.mockResolvedValue(mockInterviewFlowResponse);
        mockedService.getCandidatesByPosition.mockResolvedValue(mockCandidates);
    });

    afterEach(() => jest.resetAllMocks());

    test('aplica las clases CSS del kanban correctamente', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });

        expect(document.querySelector('.kanban-container')).toBeInTheDocument();
        expect(document.querySelector('.kanban-header')).toBeInTheDocument();
        expect(document.querySelector('.kanban-board')).toBeInTheDocument();
        expect(document.querySelector('.back-button')).toBeInTheDocument();
        expect(document.querySelector('.position-title')).toBeInTheDocument();
    });

    test('renderiza el número correcto de columnas y tarjetas', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });

        expect(document.querySelectorAll('.kanban-column')).toHaveLength(3);
        expect(document.querySelectorAll('.candidate-card')).toHaveLength(3);
    });

    test('renderiza la cantidad correcta total de bolitas de score', async () => {
        // Jane=4, Carlos=0, John=5 → 9 bolitas
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        });

        const dots = document.querySelectorAll('.score-dot');
        expect(dots).toHaveLength(9);
    });
});
```

**Ejecutar — debe PASAR** (las clases ya están en los componentes de Etapas 3-4).

---

## CSS — Implementar estilos

### 5.2 Crear/completar `frontend/src/styles/kanban.css`

```css
/* ============================================
   KANBAN BOARD — Vista de detalle de posición
   ============================================ */

.kanban-container {
    min-height: 100vh;
    background-color: #dcdcdc;
    padding: 30px 40px;
}

.kanban-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 30px;
}

.back-button {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #333;
    padding: 4px 8px;
    border-radius: 8px;
    transition: background-color 0.2s;
}

.back-button:hover {
    background-color: rgba(0, 0, 0, 0.08);
}

.position-title {
    font-size: 26px;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0;
}

.kanban-board {
    display: flex;
    gap: 20px;
    align-items: flex-start;
    overflow-x: auto;
    padding-bottom: 20px;
}

.kanban-column {
    flex: 1;
    min-width: 250px;
    max-width: 350px;
    background-color: #ffffff;
    border-radius: 16px;
    padding: 20px;
    min-height: 350px;
}

.kanban-column-title {
    font-size: 18px;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 16px;
}

.kanban-column-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 250px;
    border-radius: 8px;
    transition: background-color 0.2s ease;
    padding: 4px;
}

.kanban-column-content.dragging-over {
    background-color: #e8f4fd;
}

.candidate-card {
    background-color: #f5f5f5;
    border-radius: 10px;
    padding: 14px 16px;
    cursor: grab;
    transition: box-shadow 0.2s ease, transform 0.1s ease;
    user-select: none;
}

.candidate-card:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.candidate-card.is-dragging {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    transform: rotate(2deg);
    cursor: grabbing;
}

.candidate-name {
    font-size: 16px;
    font-weight: 500;
    color: #1a1a1a;
    margin-bottom: 6px;
}

.candidate-score {
    display: flex;
    gap: 2px;
}

.score-dot {
    color: #2ecc40;
    font-size: 18px;
    line-height: 1;
}

.kanban-loading {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background-color: #dcdcdc;
}

/* ============================================
   RESPONSIVE — Móvil
   ============================================ */
@media (max-width: 768px) {
    .kanban-container {
        padding: 16px;
    }

    .kanban-header {
        margin-bottom: 20px;
    }

    .position-title {
        font-size: 20px;
    }

    .kanban-board {
        flex-direction: column;
        gap: 16px;
    }

    .kanban-column {
        min-width: 100%;
        max-width: 100%;
        min-height: auto;
    }

    .kanban-column-content {
        min-height: 80px;
    }
}
```

---

## PLAYWRIGHT — E2E: Estilos y Responsive

### 5.3 Test E2E visual y responsive

**Agregar tests en** `frontend/e2e/kanban-board.spec.ts`:

```typescript
test.describe('Tablero Kanban - Estilos y Responsive', () => {

    test('el fondo de la página es gris', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        const bgColor = await page.locator('.kanban-container').evaluate(el =>
            window.getComputedStyle(el).backgroundColor
        );
        // #dcdcdc = rgb(220, 220, 220)
        expect(bgColor).toBe('rgb(220, 220, 220)');
    });

    test('las columnas tienen fondo blanco y bordes redondeados', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        const column = page.locator('.kanban-column').first();
        const bgColor = await column.evaluate(el => window.getComputedStyle(el).backgroundColor);
        const borderRadius = await column.evaluate(el => window.getComputedStyle(el).borderRadius);

        expect(bgColor).toBe('rgb(255, 255, 255)');
        expect(borderRadius).toBe('16px');
    });

    test('las bolitas de score son verdes', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        const dots = page.locator('.score-dot');
        if (await dots.count() > 0) {
            const color = await dots.first().evaluate(el => window.getComputedStyle(el).color);
            // #2ecc40 ≈ rgb(46, 204, 64)
            expect(color).toBe('rgb(46, 204, 64)');
        }
    });

    test('en viewport móvil las columnas se apilan verticalmente', async ({ page }) => {
        // Configurar viewport móvil
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Verificar que el board tiene flex-direction: column
        const flexDirection = await page.locator('.kanban-board').evaluate(el =>
            window.getComputedStyle(el).flexDirection
        );
        expect(flexDirection).toBe('column');
    });

    test('en viewport móvil las columnas ocupan el 100% del ancho', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        const column = page.locator('.kanban-column').first();
        const columnWidth = await column.evaluate(el => el.getBoundingClientRect().width);
        const boardWidth = await page.locator('.kanban-board').evaluate(el => el.getBoundingClientRect().width);

        // La columna debe ocupar ~100% del board (con tolerancia por padding)
        expect(columnWidth).toBeGreaterThan(boardWidth * 0.9);
    });

    test('en viewport desktop las columnas se muestran en fila', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        const flexDirection = await page.locator('.kanban-board').evaluate(el =>
            window.getComputedStyle(el).flexDirection
        );
        expect(flexDirection).toBe('row');
    });
});
```

---

## Ejecución Final — Todos los Tests

```bash
# Jest (unit + integration)
cd frontend
npx react-scripts test --watchAll=false

# Playwright (E2E) — requiere frontend + backend corriendo
npx playwright test
```

---

## Resumen Completo de Tests

### Jest — Unit + Integration (23+ tests)
| Archivo | Tests |
|---------|-------|
| `Positions.test.tsx` | 3 |
| `positionService.test.ts` | 9 |
| `CandidateCard.test.tsx` | 5 |
| `KanbanColumn.test.tsx` | 3 |
| `PositionDetail.test.tsx` | 15 (render + DnD + CSS) |
| **Total Jest** | **35** |

### Playwright — E2E (15 tests)
| Archivo | Tests |
|---------|-------|
| `position-navigation.spec.ts` | 3 |
| `kanban-board.spec.ts` | 11 (carga + estilos + responsive) |
| `drag-and-drop.spec.ts` | 4 |
| **Total Playwright** | **18** |

### **Gran Total: ~53 tests**

## Criterios de Aceptación Finales
- [ ] Todos los tests Jest pasan ✅
- [ ] Todos los tests Playwright pasan ✅
- [ ] El diseño coincide con la imagen de referencia
- [ ] Responsive funciona en < 768px
- [ ] Drag & drop funciona en el navegador
- [ ] La app compila sin errores
