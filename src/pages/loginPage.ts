import { expect, type Locator, type Page } from '@playwright/test';
import { ACCESSIBLE_NAMES, CSS, ROUTES, TEXTS } from '../constants/selectors';
import { BasePage } from './basePage';

/**
 * Page Object de inicio de sesion.
 *
 * Encapsula campos, boton y validaciones del flujo de login para que los specs
 * no dependan de detalles internos del HTML.
 */
export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly warningAlert: Locator;
  readonly myAccountHeading: Locator;

  constructor(page: Page) {
    super(page);

    // Inputs principales del formulario de autenticacion.
    this.emailInput = page.locator(CSS.login.email);
    this.passwordInput = page.locator(CSS.login.password);

    // Boton y alerta que permiten ejecutar y validar el flujo.
    this.loginButton = page.getByRole('button', { name: ACCESSIBLE_NAMES.login });
    this.warningAlert = page.locator(CSS.login.warning);

    // Se limita la busqueda al contenido principal para evitar el heading
    // "My Account" que tambien existe en el footer.
    this.myAccountHeading = page.locator('#content').getByRole('heading', { name: ACCESSIBLE_NAMES.myAccountHeading });
  }

  /**
   * Abre directamente la pantalla de login.
   */
  async open(): Promise<void> {
    await this.navigateTo(ROUTES.login);
  }

  /**
   * Diligencia credenciales y envia el formulario.
   */
  async login(email: string, password: string): Promise<void> {
    // Playwright auto-espera cada accion; no se usan waits fijos.
    await this.fillField(this.emailInput, email, 'E-Mail');
    await this.fillField(this.passwordInput, password, 'Password');
    await this.clickElement(this.loginButton, 'Login');
  }

  /**
   * Valida que el login exitoso lleve al area de cuenta.
   */
  async expectSuccessfulLogin(): Promise<void> {
    // La URL y el encabezado prueban que el usuario entro a su cuenta.
    await expect(this.page).toHaveURL(/route=account\/account/);
    await expect(this.myAccountHeading).toBeVisible();
  }

  /**
   * Valida el mensaje de error cuando las credenciales son invalidas.
   */
  async expectInvalidLoginWarning(expectedMessage?: string): Promise<void> {
    // La alerta debe aparecer siempre que las credenciales sean invalidas.
    await expect(this.warningAlert).toBeVisible();

    if (expectedMessage) {
      // Si el mensaje esperado viene desde Excel, se valida exactamente ese texto.
      await expect(this.warningAlert).toContainText(expectedMessage);
      return;
    }

    // Fallback por si se llama el metodo sin texto esperado.
    await expect(this.warningAlert).toContainText(TEXTS.invalidLoginWarning);
  }
}
