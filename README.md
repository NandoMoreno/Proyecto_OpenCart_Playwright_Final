# Proyecto Transversal: Playwright + TypeScript sobre OpenCart

Este repositorio contiene un framework de automatización E2E para OpenCart Demo, construido con Playwright, TypeScript, Page Object Model, fixtures y manejo de datos en Excel.

## Alcance

El proyecto cubre los casos obligatorios del enunciado:

1. Registro de usuario leyendo datos desde `data/inputData.xlsx`.
2. Inicio de sesión con escenario exitoso y escenario inválido.
3. Búsqueda de productos y agregado al carrito.
4. Verificación de productos en carrito.
5. Escritura de resultados en `data/outputData.xlsx`.

## Requisitos

- Node.js 18 o superior.
- npm.
- Navegador Chromium instalado por Playwright.

## Instalación

```powershell
npm install
npx playwright install chromium
```

## Ejecución

Ejecutar toda la suite:

```powershell
npm test
```

Ejecutar con navegador visible:

```powershell
npm run test:headed
```

Ver el reporte HTML después de una ejecución:

```powershell
npm run test:report
```

## URL del sitio

Por defecto se usa:

```text
https://opencart.abstracta.us/
```

Esta URL corresponde a una demo estable de OpenCart y coincide con el ejemplo enviado por el profesor. Si se necesita usar otra URL, se configura antes de ejecutar:

```powershell
$env:BASE_URL="https://demo.opencart.com/"
npm test
```

## Estructura

```text
src/
  constants/         Selectores, rutas y textos centralizados
  fixtures/          Fixtures de Playwright para inyectar Page Objects
  pages/             Page Object Model por pantalla/flujo
  tests/             Casos de prueba automatizados
  utils/             Lectura/escritura de Excel, builders y registro de resultados
data/
  inputData.xlsx     Datos de entrada
  outputData.xlsx    Resultados escritos durante la ejecución
docs/
  documento-tecnico.md
  Documento_Tecnico_OpenCart.docx
```

## Datos de prueba

El archivo `data/inputData.xlsx` tiene tres hojas:

- `UsuariosRegistro`: datos base para crear usuarios únicos.
- `LoginData`: combinaciones de credenciales válidas/ inválidas.
- `ProductosBusqueda`: productos que se buscan y agregan al carrito.

El script `npm run data:init` crea los archivos Excel si no existen. También se ejecuta automáticamente antes de `npm test`.

## Buenas prácticas aplicadas

- Page Object Model para separar UI y pruebas.
- TypeScript en modo estricto.
- Selectores centralizados.
- Uso de `getByRole`, `getByPlaceholder` y CSS estable solo cuando el control no tiene nombre accesible claro.
- Sin `waitForTimeout`.
- Fixtures para construir páginas por prueba.
- Datos únicos para evitar contaminación entre pruebas paralelas.
- Escritura de resultados en Excel con bloqueo de archivo para reducir conflictos cuando hay paralelismo.

## Evidencias

Playwright genera automáticamente:

- Reporte HTML en `playwright-report`.
- Capturas en fallos.
- Video en fallos.
- Trazas en fallos.

Estos artefactos sirven como evidencia para la presentación final.
