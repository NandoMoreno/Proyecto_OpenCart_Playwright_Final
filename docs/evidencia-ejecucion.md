# Evidencia de ejecución

Comando ejecutado:

```powershell
npx playwright test --project=chromium --reporter=list
```

Resultado final validado:

```text
Running 6 tests using 6 workers

6 passed (10.4s)
```

También se generaron estos artefactos:

- `playwright-report/index.html`: reporte HTML de Playwright.
- `data/outputData.xlsx`: registro de los 6 casos en estado `PASO`.
- `data/outputData.xlsx`, hoja `ProductosAgregados`: productos agregados y verificados en carrito.

Nota: la ejecución se realizó contra `https://opencart.abstracta.us/`, demo estable de OpenCart usada también en el ejemplo entregado por el profesor.
