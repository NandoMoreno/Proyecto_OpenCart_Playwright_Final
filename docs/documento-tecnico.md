# Documento técnico: Framework E2E OpenCart con Playwright + TypeScript

## 1. Visión general

El proyecto implementa un framework de pruebas automatizadas End to End para OpenCart Demo usando Playwright y TypeScript. El objetivo es validar los flujos principales de una tienda en línea: registro de usuario, inicio de sesión, búsqueda de productos, agregado al carrito y verificación del carrito.

La suite se diseñó como un proyecto SDET básico pero profesional: los tests no interactúan directamente con selectores dispersos, sino que usan Page Objects, fixtures y utilidades reutilizables. Los datos de entrada se leen desde `inputData.xlsx` y los resultados se escriben en `outputData.xlsx`, cumpliendo el requisito de manejo de Excel.

## 2. Decisiones arquitectónicas

Se aplicó Page Object Model para encapsular la interacción con cada pantalla. Por ejemplo, `RegisterPage` conoce los campos del formulario de registro, `LoginPage` maneja el acceso, `SearchPage` realiza búsquedas y agrega productos, y `CartPage` valida el contenido del carrito.

Los selectores se centralizaron en `src/constants/selectors.ts`. Esto evita duplicación y facilita mantenimiento: si cambia un identificador de OpenCart, se actualiza en un solo archivo. Se priorizan selectores robustos como roles, placeholders y textos visibles; los selectores CSS se usan solo cuando OpenCart expone identificadores estables o botones con iconos sin texto accesible.

La suite usa fixtures de Playwright en `customFixtures.ts` para crear los Page Objects antes de cada prueba. Esto mejora legibilidad y evita inicializar páginas manualmente en todos los archivos de test.

TypeScript se configuró en modo estricto mediante `tsconfig.json`, evitando el uso de `any` y forzando interfaces claras para usuarios, credenciales, productos y registros de ejecución.

## 3. Estrategia de datos

El archivo `data/inputData.xlsx` contiene tres hojas:

- `UsuariosRegistro`: datos base de usuarios. El correo final se genera dinámicamente para evitar duplicados.
- `LoginData`: credenciales para probar login exitoso e inválido.
- `ProductosBusqueda`: productos usados en búsqueda, agregado y verificación de carrito.

El archivo `data/outputData.xlsx` registra evidencias de ejecución:

- `ResultadosEjecucion`: caso, escenario, estado, duración y detalle.
- `ProductosAgregados`: productos que fueron agregados al carrito durante las pruebas.

Para evitar conflictos en ejecuciones paralelas, la utilidad de Excel usa un bloqueo de archivo simple antes de escribir resultados.

## 4. Casos automatizados

La suite incluye más de cuatro casos:

1. Registro exitoso de usuario.
2. Login exitoso con usuario creado durante la prueba.
3. Login inválido con mensaje de advertencia.
4. Búsqueda de producto y agregado al carrito.
5. Verificación de productos agregados dentro del carrito.

Los casos están organizados por archivo `.spec.ts` y se pueden ejecutar en paralelo porque cada test crea sus propios datos o prepara su propio carrito.

## 5. Desafíos resueltos

El primer desafío fue evitar la reutilización de correos en registro, ya que OpenCart rechaza correos duplicados. Para resolverlo, `userBuilder.ts` genera emails únicos con marca de tiempo y datos del worker.

El segundo desafío fue mantener tests paralelizables sin mezclar estados entre pruebas. Playwright crea un contexto limpio por test, y los datos se generan de forma independiente.

El tercer desafío fue escribir resultados en Excel sin romper el archivo cuando varias pruebas terminan al mismo tiempo. Por eso `excelUtils.ts` implementa un bloqueo `.lock` antes de abrir y guardar `outputData.xlsx`.

Finalmente, se evitó el uso de esperas fijas. La sincronización se apoya en auto-waits de Playwright y expectations explícitas con `expect`, lo cual hace que la suite sea más estable.
