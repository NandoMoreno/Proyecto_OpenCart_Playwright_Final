import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Clase base para todos los Page Objects.
 *
 * Reune acciones comunes como navegar, hacer clic, escribir y leer texto. Esto
 * evita repetir logica en cada pagina y mantiene los tests mas limpios.
 */
export abstract class BasePage {
  protected readonly page: Page;

  protected constructor(page: Page) {
    // Playwright entrega un objeto page por cada test. Guardarlo aqui permite
    // que las clases hijas naveguen y ubiquen elementos sin repetir constructor.
    this.page = page;
  }

  /**
   * Navega a una ruta relativa usando la baseURL configurada en Playwright.
   */
  async navigateTo(route: string): Promise<void> {
    // La ruta se combina automaticamente con baseURL de playwright.config.ts.
    await this.page.goto(route);
  }

  /**
   * Escribe texto en un campo cuando este se encuentra visible.
   */
  protected async fillField(locator: Locator, value: string, fieldName: string): Promise<void> {
    // La assertion produce un mensaje claro si el campo no aparece.
    await expect(locator, `El campo ${fieldName} debe estar visible`).toBeVisible();
    await locator.fill(value);
  }

  /**
   * Hace clic sobre un elemento cuando esta visible y habilitado.
   */
  protected async clickElement(locator: Locator, elementName: string): Promise<void> {
    // Antes del clic se valida visibilidad para fallar con una causa entendible.
    await expect(locator, `El elemento ${elementName} debe estar visible`).toBeVisible();
    await locator.click();
  }

  /**
   * Devuelve el texto visible de un elemento.
   */
  protected async readText(locator: Locator, elementName: string): Promise<string> {
    // Se retorna trim() para comparar textos sin espacios accidentales.
    await expect(locator, `El elemento ${elementName} debe estar visible`).toBeVisible();
    return (await locator.innerText()).trim();
  }
}
