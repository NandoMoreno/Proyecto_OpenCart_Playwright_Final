/**
 * Tipos compartidos por el framework.
 *
 * Centralizar interfaces permite que TypeScript valide el contrato entre
 * Excel, builders, pages y tests. Esto reduce errores de nombres de columnas
 * o datos incompletos durante la ejecucion.
 */

export type CellValue = string | number | boolean | Date | null | undefined;

// Representa una fila generica de Excel: nombre de columna -> valor.
export type SheetRow = Record<string, CellValue>;

// Estados permitidos para el reporte de salida.
export type TestStatus = 'PASO' | 'FALLO';

// Fila leida desde la hoja UsuariosRegistro.
export interface RegistrationInput {
  caseId: string;
  firstName: string;
  lastName: string;
  emailPrefix: string;
  emailDomain: string;
  telephone: string;
  password: string;
  subscribe: boolean;
  privacyPolicy: boolean;
  expectedMessage: string;
}

// Usuario ya listo para usar en el formulario de OpenCart.
export interface RegistrationUser {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  password: string;
  subscribe: boolean;
  privacyPolicy: boolean;
  expectedMessage: string;
}

// Fila leida desde la hoja LoginData.
export interface LoginCredential {
  caseId: string;
  email: string;
  password: string;
  expectedResult: 'success' | 'error';
  expectedMessage: string;
}

// Fila leida desde la hoja ProductosBusqueda.
export interface ProductSearchData {
  caseId: string;
  productName: string;
  quantity: number;
  expectedResult: string;
}

// Fila escrita en outputData.xlsx -> ResultadosEjecucion.
export interface ExecutionRecord extends SheetRow {
  Fecha: string;
  Caso: string;
  Escenario: string;
  Estado: TestStatus;
  Detalle: string;
  DuracionMs: number;
  Navegador: string;
}

// Fila escrita en outputData.xlsx -> ProductosAgregados.
export interface ProductResultRecord extends SheetRow {
  Fecha: string;
  Producto: string;
  Cantidad: number;
  Precio: string;
  Estado: string;
  Detalle: string;
}
