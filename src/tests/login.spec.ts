import { test } from '../fixtures/customFixtures';
import { runAndRecord } from '../utils/resultRecorder';
import { getLoginCredentials, getRegistrationInputs } from '../utils/testData';
import { buildRegistrationUser } from '../utils/userBuilder';

// Datos de entrada leidos desde Excel. Se usan para no dejar valores quemados
// directamente en el cuerpo de los tests.
const registrationInputs = getRegistrationInputs();
const loginCredentials = getLoginCredentials();

test.describe('Caso 2 - Inicio de sesion', () => {
  // Caso positivo: se crea un usuario real en la demo y luego se prueba el login.
  test('CP-002 permite iniciar sesion con usuario valido', async (
    { loginPage, registerPage, testRunId },
    testInfo
  ) => {
    // El wrapper registra el resultado del test en outputData.xlsx.
    await runAndRecord(
      testInfo,
      { caseId: 'CP-002', scenario: 'Login exitoso con usuario creado durante la prueba' },
      async () => {
        // Se genera un usuario unico para que el test sea repetible y paralelo.
        const user = buildRegistrationUser(registrationInputs[1] ?? registrationInputs[0], `login-${testRunId}`);

        await test.step('Crear usuario de preparacion', async () => {
          // Primero se registra el usuario, porque OpenCart requiere una cuenta
          // existente para validar un login exitoso.
          await registerPage.register(user);
          await registerPage.expectSuccessfulRegistration();
          // Se cierra sesion para que el siguiente paso empiece desde login.
          await registerPage.logout();
        });

        await test.step('Ingresar con credenciales validas', async () => {
          // El Page Object de login abre la pantalla y envia email/password.
          await loginPage.open();
          await loginPage.login(user.email, user.password);
        });

        await test.step('Validar acceso a My Account', async () => {
          // La validacion confirma que OpenCart redirige al area de cuenta.
          await loginPage.expectSuccessfulLogin();
        });
      }
    );
  });

  // Caso negativo: se intenta iniciar sesion con un usuario inexistente.
  test('CP-003 muestra advertencia con credenciales invalidas', async ({ loginPage, testRunId }, testInfo) => {
    await runAndRecord(
      testInfo,
      { caseId: 'CP-003', scenario: 'Login rechazado con credenciales invalidas desde Excel' },
      async () => {
        // Se toma del Excel la fila marcada como esperada para error.
        const invalidCredential = loginCredentials.find((credential) => credential.expectedResult === 'error');

        if (!invalidCredential) {
          throw new Error('No existe una fila invalida en la hoja LoginData.');
        }

        // Se usa un correo invalido unico. Esto evita que la demo bloquee una
        // misma cuenta por muchos intentos fallidos durante varias ejecuciones.
        const invalidSuffix = testRunId.replace(/[^a-z0-9]/gi, '').slice(0, 18).toLowerCase();
        const uniqueInvalidEmail = `usuario.invalido.${invalidSuffix}@example.com`;

        await test.step('Intentar login con credenciales invalidas', async () => {
          await loginPage.open();
          await loginPage.login(uniqueInvalidEmail, invalidCredential.password);
        });

        await test.step('Validar mensaje de advertencia', async () => {
          // Se valida el mensaje esperado definido en LoginData.
          await loginPage.expectInvalidLoginWarning(invalidCredential.expectedMessage);
        });
      }
    );
  });
});
