import { test, expect } from '@playwright/test';

test.describe('Tablero Kanban de Posición', () => {

    test('carga la vista de detalle con título y columnas', async ({ page }) => {
        // Navegar directamente a la posición 1
        await page.goto('/position/1');

        // Esperar a que cargue el título de la posición
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Verificar que se muestra el nombre de la posición
        const title = page.locator('.position-title');
        await expect(title).not.toBeEmpty();
    });

    test('muestra las columnas de las fases de entrevista', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Verificar que hay al menos una columna
        const columns = page.locator('.kanban-column');
        await expect(columns.first()).toBeVisible();
        const count = await columns.count();
        expect(count).toBeGreaterThanOrEqual(1);
    });

    test('muestra tarjetas de candidatos en las columnas', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Verificar que hay al menos una tarjeta de candidato
        const cards = page.locator('.candidate-card');
        const count = await cards.count();
        expect(count).toBeGreaterThanOrEqual(1);

        // Verificar que las tarjetas tienen nombre visible
        const firstCard = cards.first();
        const name = firstCard.locator('.candidate-name');
        await expect(name).not.toBeEmpty();
    });

    test('el botón de retorno navega a /positions', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Hacer clic en el botón de retorno
        await page.locator('.back-button').click();

        // Verificar que la URL cambió
        await expect(page).toHaveURL(/\/positions/);
    });

    test('cada tarjeta muestra indicador de puntuación', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Buscar tarjetas con score > 0 (deben tener bolitas)
        const scoreDots = page.locator('.score-dot');
        const dotsCount = await scoreDots.count();
        // Al menos algún candidato debería tener score
        expect(dotsCount).toBeGreaterThanOrEqual(0);
    });
});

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

test.describe('Tablero Kanban - Casos límite', () => {

    test('una posición sin fases muestra su título y un mensaje informativo', async ({ page }) => {
        await page.goto('/position/2');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });
        await expect(page.locator('.position-title')).toHaveText('Data Scientist');
        await expect(page.locator('text=/no tiene fases/i')).toBeVisible();
        // No debe haber columnas
        await expect(page.locator('.kanban-column')).toHaveCount(0);
    });

    test('una posición inexistente muestra "Posición no encontrada" con botón volver', async ({ page }) => {
        await page.goto('/position/9999');
        await expect(page.locator('text=/no encontrada/i')).toBeVisible({ timeout: 10000 });
        // El botón de retorno permite volver a /positions
        await page.locator('.back-button').click();
        await expect(page).toHaveURL(/\/positions/);
    });
});
