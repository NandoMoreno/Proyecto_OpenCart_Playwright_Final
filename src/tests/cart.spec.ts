import { expect, test } from '../fixtures/customFixtures';
import { runAndRecord, writeProductRecord } from '../utils/resultRecorder';
import { getProductSearchData } from '../utils/testData';

// Lista de productos que se agregan y despues se validan en el carrito.
const products = getProductSearchData();

test.describe('Caso 4 - Verificacion de carrito', () => {
  // Este caso prepara el carrito dentro del mismo test para evitar depender de
  // pruebas anteriores. Asi se mantiene independiente y paralelizable.
  test('CP-005 verifica productos agregados en el carrito', async ({ cartPage, searchPage }, testInfo) => {
    await runAndRecord(
      testInfo,
      { caseId: 'CP-005', scenario: 'Verificacion de cantidades y precios en carrito' },
      async () => {
        await test.step('Agregar productos requeridos para preparar el carrito', async () => {
          await searchPage.openHome();

          // Cada producto del Excel se busca y agrega antes de abrir el carrito.
          for (const product of products) {
            await searchPage.searchProduct(product.productName);
            await searchPage.expectProductInResults(product.productName);
            await searchPage.addProductToCart(product);
          }
        });

        await test.step('Abrir carrito y validar cada producto', async () => {
          await cartPage.open();

          for (const product of products) {
            // Validacion principal: el producto debe estar visible en el carrito.
            await cartPage.expectProductInCart(product.productName);
            // Validacion de cantidad segun la columna quantity del Excel.
            await expect(await cartPage.getProductQuantity(product.productName)).toBe(String(product.quantity));

            // Se lee precio unitario para dejar evidencia de lo verificado.
            const unitPrice = await cartPage.getUnitPrice(product.productName);
            await writeProductRecord({
              Fecha: new Date().toISOString(),
              Producto: product.productName,
              Cantidad: product.quantity,
              Precio: unitPrice,
              Estado: 'Verificado en carrito',
              Detalle: 'Producto visible con cantidad esperada'
            });
          }
        });
      }
    );
  });
});
