import type { RegistrationInput, RegistrationUser } from './types';

/**
 * Limpia textos para usarlos dentro de un correo electronico.
 */
function sanitizeEmailPart(value: string): string {
  return value
    // OpenCart espera correos validos; por eso se eliminan caracteres raros.
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '.')
    .replace(/\.+/g, '.')
    .replace(/^\.|\.$/g, '');
}

/**
 * Construye un correo unico para que OpenCart no rechace registros repetidos.
 */
export function buildUniqueEmail(input: RegistrationInput, suffix: string): string {
  // emailPrefix y emailDomain vienen desde inputData.xlsx.
  const prefix = sanitizeEmailPart(input.emailPrefix);
  const domain = sanitizeEmailPart(input.emailDomain);
  // El sufijo viene del testRunId y se recorta para no superar limites de email.
  const safeSuffix = sanitizeEmailPart(suffix).replace(/[^a-z0-9]/g, '').slice(0, 20);
  const localPart = `${prefix}.${safeSuffix}`.slice(0, 60);

  return `${localPart}@${domain}`;
}

/**
 * Transforma una fila base de Excel en un usuario listo para registrar.
 */
export function buildRegistrationUser(input: RegistrationInput, suffix: string): RegistrationUser {
  // Se conserva todo lo del Excel, pero el correo se reemplaza por uno unico.
  return {
    firstName: input.firstName,
    lastName: input.lastName,
    email: buildUniqueEmail(input, suffix),
    telephone: input.telephone,
    password: input.password,
    subscribe: input.subscribe,
    privacyPolicy: input.privacyPolicy,
    expectedMessage: input.expectedMessage
  };
}
