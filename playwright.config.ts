import { defineConfig, devices } from '@playwright/test';

/**
 * URL base del sitio bajo prueba.
 *
 * Por defecto se usa la demo estable de OpenCart alojada por Abstracta, la misma
 * del ejemplo entregado por el profesor. Si el docente exige otra URL, se puede
 * ejecutar con:
 *
 *   $env:BASE_URL="https://demo.opencart.com/"
 *   npm test
 */
const baseURL = process.env.BASE_URL ?? 'https://opencart.abstracta.us/';

export default defineConfig({
  // Carpeta donde Playwright buscara los archivos *.spec.ts.
  testDir: './src/tests',
  // Permite ejecutar varios tests al mismo tiempo.
  fullyParallel: true,
  // Tiempo maximo por prueba.
  timeout: 60_000,
  expect: {
    // Tiempo maximo para assertions como toBeVisible o toContainText.
    timeout: 10_000
  },
  reporter: [
    // list muestra el avance en consola.
    ['list'],
    // html genera evidencia navegable en playwright-report/index.html.
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  use: {
    // baseURL permite que las paginas naveguen con rutas relativas.
    baseURL,
    // Tiempos maximos de acciones y navegacion para evitar tests colgados.
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // Evidencias automaticas cuando algo falla.
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    {
      // Proyecto principal de navegacion usado en la sustentacion.
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  // Carpeta para trazas, videos y archivos de fallos.
  outputDir: 'test-results'
});
