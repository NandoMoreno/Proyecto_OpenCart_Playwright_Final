import { expect, type Locator, type Page } from '@playwright/test';
import { CSS, ROUTES } from '../constants/selectors';
import { BasePage } from './basePage';

/**
 * Page Object del carrito de compras.
 */
export class CartPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Abre directamente la pagina de carrito.
   */
  async open(): Promise<void> {
    await this.navigateTo(ROUTES.cart);
  }

  /**
   * Ubica una fila del carrito por nombre de producto.
   */
  productRow(productName: string): Locator {
    // El carrito muestra una tabla; se filtra la fila que contiene el producto.
    return this.page.locator(CSS.cart.tableRows).filter({ hasText: productName }).first();
  }

  /**
   * Valida que el producto exista en el carrito.
   */
  async expectProductInCart(productName: string): Promise<void> {
    await expect(this.productRow(productName)).toBeVisible();
  }

  /**
   * Lee la cantidad del producto desde el input de cantidad del carrito.
   */
  async getProductQuantity(productName: string): Promise<string> {
    // La cantidad esta en un input editable dentro de la fila del producto.
    const quantityInput = this.productRow(productName).locator(CSS.cart.quantityInput).first();
    await expect(quantityInput).toBeVisible();
    return quantityInput.inputValue();
  }

  /**
   * Lee el precio unitario visible de la fila del producto.
   */
  async getUnitPrice(productName: string): Promise<string> {
    // En la tabla de carrito, la columna 5 contiene el precio unitario.
    const priceCell = this.productRow(productName).locator('td').nth(4);
    return this.readText(priceCell, `Unit price ${productName}`);
  }
}
