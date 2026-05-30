import { INPUT_DATA_PATH, readSheet, toBoolean, toNumber, toText } from './excelUtils';
import type { LoginCredential, ProductSearchData, RegistrationInput, SheetRow } from './types';

/**
 * Obtiene un campo obligatorio desde una fila de Excel.
 */
function requiredText(row: SheetRow, column: string, rowIndex: number): string {
  // rowIndex empieza en 0, por eso se suma 2 para coincidir con la fila real de Excel.
  const value = toText(row[column]);

  if (!value) {
    throw new Error(`La columna "${column}" esta vacia en la fila ${rowIndex + 2}`);
  }

  return value;
}

/**
 * Lee usuarios base para el flujo de registro.
 */
export function getRegistrationInputs(): RegistrationInput[] {
  // El mapper convierte cada fila de Excel en un objeto RegistrationInput tipado.
  return readSheet(INPUT_DATA_PATH, 'UsuariosRegistro', (row, index) => ({
    caseId: requiredText(row, 'caseId', index),
    firstName: requiredText(row, 'firstName', index),
    lastName: requiredText(row, 'lastName', index),
    emailPrefix: requiredText(row, 'emailPrefix', index),
    emailDomain: requiredText(row, 'emailDomain', index),
    telephone: requiredText(row, 'telephone', index),
    password: requiredText(row, 'password', index),
    subscribe: toBoolean(row.subscribe),
    privacyPolicy: toBoolean(row.privacyPolicy),
    expectedMessage: requiredText(row, 'expectedMessage', index)
  }));
}

/**
 * Lee combinaciones de credenciales para pruebas de login.
 */
export function getLoginCredentials(): LoginCredential[] {
  return readSheet(INPUT_DATA_PATH, 'LoginData', (row, index) => {
    // expectedResult controla si el caso debe terminar en login exitoso o error.
    const expectedResult = requiredText(row, 'expectedResult', index).toLowerCase();

    if (expectedResult !== 'success' && expectedResult !== 'error') {
      throw new Error(`expectedResult debe ser "success" o "error" en fila ${index + 2}`);
    }

    return {
      // Se retorna un objeto con nombres claros para que los tests no dependan
      // directamente de las columnas del Excel.
      caseId: requiredText(row, 'caseId', index),
      email: requiredText(row, 'email', index),
      password: requiredText(row, 'password', index),
      expectedResult,
      expectedMessage: requiredText(row, 'expectedMessage', index)
    };
  });
}

/**
 * Lee productos que se buscaran y agregaran al carrito.
 */
export function getProductSearchData(): ProductSearchData[] {
  // quantity se convierte a numero; si falta, el valor por defecto es 1.
  return readSheet(INPUT_DATA_PATH, 'ProductosBusqueda', (row, index) => ({
    caseId: requiredText(row, 'caseId', index),
    productName: requiredText(row, 'productName', index),
    quantity: toNumber(row.quantity, 1),
    expectedResult: requiredText(row, 'expectedResult', index)
  }));
}
