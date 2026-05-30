import { test } from '../fixtures/customFixtures';
import { runAndRecord, writeProductRecord } from '../utils/resultRecorder';
import { getProductSearchData } from '../utils/testData';

// Productos parametrizados desde data/inputData.xlsx -> ProductosBusqueda.
// Cada fila del Excel genera una prueba independiente.
const products = getProductSearchData();

test.describe('Caso 3 - Busqueda y agregado al carrito', () => {
  // Se recorre la lista del Excel para probar el mismo flujo con varios productos.
  for (const product of products) {
    test(`CP-004 busca y agrega ${product.productName} al carrito`, async ({ searchPage }, testInfo) => {
      await runAndRecord(
        testInfo,
        { caseId: `${product.caseId}-SEARCH`, scenario: `Buscar y agregar ${product.productName}` },
        async () => {
          await test.step('Buscar producto desde la pagina principal', async () => {
            // Se inicia en home porque el buscador global esta en la cabecera.
            await searchPage.openHome();
            await searchPage.searchProduct(product.productName);
          });

          await test.step('Validar que el producto aparece en resultados', async () => {
            // Antes de agregar al carrito se confirma que el producto existe.
            await searchPage.expectProductInResults(product.productName);
          });

          const price = await test.step('Agregar producto al carrito', async () => {
            // Se captura el precio visible para dejar evidencia en outputData.xlsx.
            const visiblePrice = await searchPage.getVisibleProductPrice(product.productName);
            await searchPage.addProductToCart(product);
            return visiblePrice;
          });

          // Escritura bonus solicitada por el enunciado: productos agregados.
          await writeProductRecord({
            Fecha: new Date().toISOString(),
            Producto: product.productName,
            Cantidad: product.quantity,
            Precio: price,
            Estado: 'Agregado',
            Detalle: product.expectedResult
          });
        }
      );
    });
  }
});
