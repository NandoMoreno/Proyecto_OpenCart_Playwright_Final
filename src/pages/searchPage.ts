import { expect, type Locator, type Page } from '@playwright/test';
import { ACCESSIBLE_NAMES, CSS, PLACEHOLDERS, ROUTES, TEXTS } from '../constants/selectors';
import type { ProductSearchData } from '../utils/types';
import { BasePage } from './basePage';

/**
 * Page Object para busqueda de productos y agregado al carrito.
 */
export class SearchPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly successAlert: Locator;

  constructor(page: Page) {
    super(page);

    // Buscador global visible en la cabecera de OpenCart.
    this.searchInput = page.getByPlaceholder(PLACEHOLDERS.search);
    // El boton de busqueda es principalmente un icono, por eso se usa CSS estable.
    this.searchButton = page.locator(CSS.search.button);
    // Al agregar al carrito, OpenCart muestra una alerta verde de exito.
    this.successAlert = page.locator(CSS.search.successAlert);
  }

  /**
   * Abre la pagina principal antes de iniciar una busqueda.
   */
  async openHome(): Promise<void> {
    await this.navigateTo(ROUTES.home);
  }

  /**
   * Busca un producto desde el campo global de OpenCart.
   */
  async searchProduct(productName: string): Promise<void> {
    // Escribe el nombre del producto que viene desde Excel.
    await this.fillField(this.searchInput, productName, 'Search');
    await this.clickElement(this.searchButton, 'Search Button');
    // Confirma que la busqueda llevo a la pantalla de resultados.
    await expect(this.page).toHaveURL(/route=product\/search/);
  }

  /**
   * Devuelve la tarjeta del producto dentro de los resultados.
   */
  productCard(productName: string): Locator {
    // Busca una tarjeta de producto que contenga el nombre esperado.
    return this.page.locator(CSS.search.productCard).filter({ hasText: productName }).first();
  }

  /**
   * Valida que el producto aparezca en los resultados.
   */
  async expectProductInResults(productName: string): Promise<void> {
    await expect(this.productCard(productName)).toBeVisible();
  }

  /**
   * Obtiene el precio visible en la tarjeta del producto.
   */
  async getVisibleProductPrice(productName: string): Promise<string> {
    // El texto de precio puede traer varias lineas; se toma la primera visible.
    const rawPrice = await this.readText(this.productCard(productName).locator('.price'), 'Product Price');
    return rawPrice.split('\n')[0].trim();
  }

  /**
   * Agrega el producto al carrito la cantidad indicada por los datos.
   */
  async addProductToCart(product: ProductSearchData): Promise<void> {
    const card = this.productCard(product.productName);
    // Primero intenta un selector accesible por rol. Si la demo no expone bien
    // el nombre del boton, se usa el onclick estable de OpenCart como respaldo.
    const addButton = card
      .getByRole('button', { name: ACCESSIBLE_NAMES.addToCart })
      .or(card.locator('button[onclick*="cart.add"]').first());

    // Si quantity es mayor a 1, se repite el clic la cantidad indicada.
    for (let attempt = 0; attempt < product.quantity; attempt += 1) {
      await this.clickElement(addButton, `Add to Cart ${product.productName}`);
      // Se valida que OpenCart confirme que agrego el producto correcto.
      await expect(this.successAlert).toContainText(TEXTS.addToCartSuccess);
      await expect(this.successAlert).toContainText(product.productName);
    }
  }
}
