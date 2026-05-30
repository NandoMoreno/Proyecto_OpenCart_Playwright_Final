import { test } from '../fixtures/customFixtures';
import { runAndRecord } from '../utils/resultRecorder';
import { getRegistrationInputs } from '../utils/testData';
import { buildRegistrationUser } from '../utils/userBuilder';

// Se leen los datos desde Excel una sola vez al cargar el archivo de pruebas.
// La hoja usada es data/inputData.xlsx -> UsuariosRegistro.
const registrationInputs = getRegistrationInputs();

// describe agrupa todos los escenarios que pertenecen al caso de registro.
test.describe('Caso 1 - Registro de usuario', () => {
  // Este test valida el flujo feliz: un usuario nuevo se registra correctamente.
  test('CP-001 registra un usuario nuevo exitosamente', async ({ registerPage, testRunId }, testInfo) => {
    // runAndRecord ejecuta el caso y escribe PASO/FALLO en data/outputData.xlsx.
    await runAndRecord(
      testInfo,
      { caseId: 'CP-001', scenario: 'Registro exitoso con datos desde Excel' },
      async () => {
        // El Excel trae datos base; userBuilder crea un correo unico para que
        // OpenCart no rechace el registro por email duplicado.
        const user = buildRegistrationUser(registrationInputs[0], `registro-${testRunId}`);

        // test.step divide la evidencia del reporte HTML en pasos entendibles.
        await test.step('Diligenciar y enviar formulario de registro', async () => {
          // registerPage encapsula toda la interaccion con el formulario.
          await registerPage.register(user);
        });

        await test.step('Validar mensaje de cuenta creada', async () => {
          // Se verifica URL de exito y mensaje de confirmacion de OpenCart.
          await registerPage.expectSuccessfulRegistration();
        });
      }
    );
  });
});
