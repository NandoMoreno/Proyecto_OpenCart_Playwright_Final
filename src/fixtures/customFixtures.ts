import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/cartPage';
import { LoginPage } from '../pages/loginPage';
import { RegisterPage } from '../pages/registerPage';
import { SearchPage } from '../pages/searchPage';

interface AppFixtures {
  // Page Object de registro disponible como parametro del test.
  registerPage: RegisterPage;
  // Page Object de login disponible como parametro del test.
  loginPage: LoginPage;
  // Page Object de busqueda y agregado al carrito.
  searchPage: SearchPage;
  // Page Object especifico de la pantalla de carrito.
  cartPage: CartPage;
  // Identificador unico por test, usado para correos y datos no repetidos.
  testRunId: string;
}

/**
 * Fixture principal del framework.
 *
 * Cada test recibe Page Objects ya construidos. Esto mantiene los specs
 * enfocados en pasos de negocio y no en inicializacion repetitiva.
 */
export const test = base.extend<AppFixtures>({
  registerPage: async ({ page }, use) => {
    // use entrega el objeto al test y Playwright controla su ciclo de vida.
    await use(new RegisterPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  searchPage: async ({ page }, use) => {
    await use(new SearchPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  testRunId: async ({}, use, testInfo) => {
    // Combina worker, timestamp y titulo para crear un valor unico por ejecucion.
    const safeTitle = testInfo.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    await use(`${testInfo.workerIndex}-${Date.now()}-${safeTitle}`);
  }
});

export { expect };
