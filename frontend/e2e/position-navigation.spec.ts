import { test, expect } from '@playwright/test';

test.describe('Navegación de Posiciones', () => {

    test('la página de posiciones carga correctamente', async ({ page }) => {
        await page.goto('/positions');
        await expect(page.locator('text=Posiciones')).toBeVisible();
        await expect(page.locator('text=Senior Full-Stack Engineer')).toBeVisible();
        await expect(page.locator('text=Data Scientist')).toBeVisible();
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

test.describe('Filtros de Posiciones', () => {

    test('el filtro de título reduce las tarjetas mostradas', async ({ page }) => {
        await page.goto('/positions');
        await expect(page.getByText('Senior Full-Stack Engineer')).toBeVisible();
        await expect(page.getByText('Data Scientist')).toBeVisible();

        await page.getByLabel('Buscar por título').fill('data');

        await expect(page.getByText('Data Scientist')).toBeVisible();
        await expect(page.getByText('Senior Full-Stack Engineer')).toHaveCount(0);
    });

    test('el filtro de manager reduce las tarjetas mostradas', async ({ page }) => {
        await page.goto('/positions');
        await page.getByLabel('Filtrar por manager').selectOption('John Doe');

        await expect(page.getByText('Senior Full-Stack Engineer')).toBeVisible();
        await expect(page.getByText('Data Scientist')).toHaveCount(0);
    });

    test('el filtro de fecha muestra deadlines en o antes de la fecha elegida', async ({ page }) => {
        await page.goto('/positions');

        // Una fecha entre ambos deadlines deja solo la de deadline más temprano
        await page.getByLabel('Buscar por fecha').fill('2026-06-30');
        await expect(page.getByText('Senior Full-Stack Engineer')).toBeVisible();
        await expect(page.getByText('Data Scientist')).toHaveCount(0);

        // Una fecha posterior a ambos deadlines muestra las dos
        await page.getByLabel('Buscar por fecha').fill('2026-12-31');
        await expect(page.getByText('Senior Full-Stack Engineer')).toBeVisible();
        await expect(page.getByText('Data Scientist')).toBeVisible();
    });

    test('sin coincidencias muestra un mensaje', async ({ page }) => {
        await page.goto('/positions');
        await page.getByLabel('Buscar por título').fill('zzz-no-existe');
        await expect(page.getByText(/no se encontraron posiciones/i)).toBeVisible();
    });
});
