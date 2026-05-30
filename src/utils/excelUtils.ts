import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';
import type { CellValue, ExecutionRecord, ProductResultRecord, SheetRow } from './types';

/**
 * Rutas absolutas a los libros Excel del proyecto.
 *
 * Usar process.cwd() permite ejecutar los tests desde la raiz del proyecto,
 * que es la forma estandar de correr Playwright con npm.
 */
export const INPUT_DATA_PATH = path.resolve(process.cwd(), 'data', 'inputData.xlsx');
export const OUTPUT_DATA_PATH = path.resolve(process.cwd(), 'data', 'outputData.xlsx');

const OUTPUT_HEADERS = {
  // Hoja donde se guarda el estado de cada test ejecutado.
  ResultadosEjecucion: ['Fecha', 'Caso', 'Escenario', 'Estado', 'Detalle', 'DuracionMs', 'Navegador'],
  // Hoja donde se guardan productos agregados o verificados en carrito.
  ProductosAgregados: ['Fecha', 'Producto', 'Cantidad', 'Precio', 'Estado', 'Detalle']
} as const;

/**
 * Pausa breve usada por el bloqueo de archivo.
 */
function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Convierte un valor leido desde Excel a texto limpio.
 */
export function toText(value: CellValue): string {
  return String(value ?? '').trim();
}

/**
 * Convierte valores humanos de Excel a booleanos.
 */
export function toBoolean(value: CellValue): boolean {
  const normalized = toText(value).toLowerCase();
  // Se aceptan varias formas para que el Excel sea facil de editar.
  return ['true', '1', 'si', 'yes', 'y'].includes(normalized);
}

/**
 * Convierte valores numericos de Excel y aplica un valor por defecto si falta.
 */
export function toNumber(value: CellValue, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Lee una hoja de Excel y la transforma a registros tipados.
 */
export function readSheet<T>(
  workbookPath: string,
  sheetName: string,
  mapper: (row: SheetRow, index: number) => T
): T[] {
  if (!fs.existsSync(workbookPath)) {
    // Error claro si el libro no fue creado o se ejecuto desde otra carpeta.
    throw new Error(`No existe el archivo Excel: ${workbookPath}`);
  }

  const workbook = XLSX.readFile(workbookPath);
  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    // Error claro si el nombre de la hoja no coincide con lo esperado.
    throw new Error(`No existe la hoja "${sheetName}" en ${workbookPath}`);
  }

  // defval conserva celdas vacias como "" para que el mapper pueda validarlas.
  const rows = XLSX.utils.sheet_to_json<SheetRow>(worksheet, { defval: '' });
  return rows.map(mapper);
}

/**
 * Crea un libro Excel simple a partir de hojas y filas JSON.
 */
function writeWorkbook(workbookPath: string, sheets: Record<string, SheetRow[]>): void {
  const workbook = XLSX.utils.book_new();

  for (const [sheetName, rows] of Object.entries(sheets)) {
    // Cada clave del objeto sheets se convierte en una hoja del libro.
    const worksheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  }

  XLSX.writeFile(workbook, workbookPath);
}

/**
 * Crea inputData.xlsx cuando no existe.
 *
 * Este archivo contiene datos editables por el equipo. Los correos de registro
 * se completan dinamicamente para evitar duplicados en OpenCart.
 */
export function ensureInputWorkbook(): void {
  if (fs.existsSync(INPUT_DATA_PATH)) {
    // Si el equipo ya edito el Excel, no se sobrescribe.
    return;
  }

  fs.mkdirSync(path.dirname(INPUT_DATA_PATH), { recursive: true });

  writeWorkbook(INPUT_DATA_PATH, {
    UsuariosRegistro: [
      {
        caseId: 'REG-001',
        firstName: 'Juan',
        lastName: 'Pruebas',
        emailPrefix: 'juan.pruebas',
        emailDomain: 'example.com',
        telephone: '3001234567',
        password: 'Password123!',
        subscribe: 'true',
        privacyPolicy: 'true',
        expectedMessage: 'Congratulations! Your new account has been successfully created!'
      },
      {
        caseId: 'REG-002',
        firstName: 'Maria',
        lastName: 'Calidad',
        emailPrefix: 'maria.calidad',
        emailDomain: 'example.com',
        telephone: '3007654321',
        password: 'Password123!',
        subscribe: 'false',
        privacyPolicy: 'true',
        expectedMessage: 'Congratulations! Your new account has been successfully created!'
      }
    ],
    LoginData: [
      {
        caseId: 'LOG-001',
        email: 'dynamic-user-created-during-test',
        password: 'Password123!',
        expectedResult: 'success',
        expectedMessage: 'My Account'
      },
      {
        caseId: 'LOG-002',
        email: 'usuario.invalido@example.com',
        password: 'ClaveIncorrecta123!',
        expectedResult: 'error',
        expectedMessage: 'Warning: No match for E-Mail Address and/or Password.'
      }
    ],
    ProductosBusqueda: [
      {
        caseId: 'PROD-001',
        productName: 'MacBook',
        quantity: 1,
        expectedResult: 'Producto visible y agregado al carrito'
      },
      {
        caseId: 'PROD-002',
        productName: 'iPhone',
        quantity: 1,
        expectedResult: 'Producto visible y agregado al carrito'
      }
    ]
  });
}

/**
 * Crea outputData.xlsx con encabezados cuando no existe.
 */
export function ensureOutputWorkbook(): void {
  if (fs.existsSync(OUTPUT_DATA_PATH)) {
    // Se conserva evidencia previa salvo que se regenere el archivo manualmente.
    return;
  }

  fs.mkdirSync(path.dirname(OUTPUT_DATA_PATH), { recursive: true });

  const workbook = XLSX.utils.book_new();

  for (const [sheetName, headers] of Object.entries(OUTPUT_HEADERS)) {
    const worksheet = XLSX.utils.aoa_to_sheet([[...headers]]);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  }

  XLSX.writeFile(workbook, OUTPUT_DATA_PATH);
}

/**
 * Ejecuta una escritura con bloqueo de archivo.
 *
 * Playwright puede correr tests en paralelo. Este lock evita que dos workers
 * guarden outputData.xlsx al mismo tiempo.
 */
async function withFileLock<T>(targetPath: string, action: () => Promise<T> | T): Promise<T> {
  const lockPath = `${targetPath}.lock`;
  const deadline = Date.now() + 10_000;
  let lockDescriptor: number | undefined;

  while (lockDescriptor === undefined) {
    try {
      // 'wx' crea el lock solo si no existe; si existe, otro worker esta escribiendo.
      lockDescriptor = fs.openSync(lockPath, 'wx');
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === 'EEXIST' && Date.now() < deadline) {
        // Espera corta antes de volver a intentar tomar el lock.
        await delay(100);
        continue;
      }

      throw error;
    }
  }

  try {
    return await action();
  } finally {
    // Siempre se libera el lock para no bloquear futuras ejecuciones.
    fs.closeSync(lockDescriptor);
    if (fs.existsSync(lockPath)) {
      fs.unlinkSync(lockPath);
    }
  }
}

/**
 * Agrega filas a una hoja del archivo de salida sin borrar datos existentes.
 */
export async function appendRowsToOutput(sheetName: keyof typeof OUTPUT_HEADERS, rows: SheetRow[]): Promise<void> {
  await withFileLock(OUTPUT_DATA_PATH, () => {
    ensureOutputWorkbook();

    const workbook = XLSX.readFile(OUTPUT_DATA_PATH);
    const worksheet = workbook.Sheets[sheetName];
    // Se leen filas existentes para agregar nuevas al final sin borrar evidencia.
    const existingRows = worksheet
      ? XLSX.utils.sheet_to_json<SheetRow>(worksheet, { defval: '' })
      : [];

    const nextRows = [...existingRows, ...rows];
    const headers = [...OUTPUT_HEADERS[sheetName]];
    // Se reconstruye la hoja con encabezados definidos para mantener columnas fijas.
    workbook.Sheets[sheetName] = XLSX.utils.json_to_sheet(nextRows, { header: headers });

    if (!workbook.SheetNames.includes(sheetName)) {
      workbook.SheetNames.push(sheetName);
    }

    XLSX.writeFile(workbook, OUTPUT_DATA_PATH);
  });
}

/**
 * Registra el resultado de un caso de prueba.
 */
export async function recordExecution(record: ExecutionRecord): Promise<void> {
  await appendRowsToOutput('ResultadosEjecucion', [record]);
}

/**
 * Registra un producto agregado al carrito.
 */
export async function recordProductAdded(record: ProductResultRecord): Promise<void> {
  await appendRowsToOutput('ProductosAgregados', [record]);
}
