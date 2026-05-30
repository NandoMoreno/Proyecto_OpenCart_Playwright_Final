import type { TestInfo } from '@playwright/test';
import { recordExecution, recordProductAdded } from './excelUtils';
import type { ProductResultRecord, TestStatus } from './types';

export interface TestMetadata {
  // Identificador del caso de prueba, por ejemplo CP-001.
  caseId: string;
  // Descripcion corta que se escribira en el Excel.
  scenario: string;
}

/**
 * Convierte errores desconocidos a texto legible para el Excel.
 */
function errorToMessage(error: unknown): string {
  // Si es un Error normal de JavaScript, se usa message.
  if (error instanceof Error) {
    return error.message;
  }

  // Si Playwright lanza otro tipo de valor, se convierte a texto.
  return String(error);
}

/**
 * Ejecuta un test y registra PASO/FALLO en outputData.xlsx.
 */
export async function runAndRecord(
  testInfo: TestInfo,
  metadata: TestMetadata,
  action: () => Promise<void>
): Promise<void> {
  // Se guarda hora inicial para calcular duracion al final.
  const startedAt = Date.now();
  // En este proyecto normalmente sera "chromium", definido en config.
  const browserName = testInfo.project.name;

  try {
    // Ejecuta el cuerpo real del test.
    await action();
    // Si no hubo error, se registra PASO.
    await writeExecutionRecord(metadata, 'PASO', 'Ejecucion finalizada correctamente.', startedAt, browserName);
  } catch (error) {
    // Si hubo error, se registra FALLO y luego se relanza para que Playwright
    // tambien marque el test como fallido en su reporte HTML.
    await writeExecutionRecord(metadata, 'FALLO', errorToMessage(error), startedAt, browserName);
    throw error;
  }
}

/**
 * Registra productos agregados durante los tests de carrito.
 */
export async function writeProductRecord(record: ProductResultRecord): Promise<void> {
  await recordProductAdded(record);
}

/**
 * Construye la fila estandar de resultados de ejecucion.
 */
async function writeExecutionRecord(
  metadata: TestMetadata,
  status: TestStatus,
  detail: string,
  startedAt: number,
  browserName: string
): Promise<void> {
  // La estructura del objeto coincide con las columnas de ResultadosEjecucion.
  await recordExecution({
    Fecha: new Date().toISOString(),
    Caso: metadata.caseId,
    Escenario: metadata.scenario,
    Estado: status,
    Detalle: detail,
    DuracionMs: Date.now() - startedAt,
    Navegador: browserName
  });
}
