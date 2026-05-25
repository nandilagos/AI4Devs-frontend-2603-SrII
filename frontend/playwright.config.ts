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
