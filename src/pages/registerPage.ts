import { expect, type Locator, type Page } from '@playwright/test';
import { ACCESSIBLE_NAMES, CSS, ROUTES, TEXTS } from '../constants/selectors';
import type { RegistrationUser } from '../utils/types';
import { BasePage } from './basePage';

/**
 * Page Object del formulario de registro de OpenCart.
 *
 * Esta clase conoce los campos y acciones necesarias para crear una cuenta,
 * mientras que los tests solo expresan el escenario de negocio.
 */
export class RegisterPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly telephoneInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly subscribeYesRadio: Locator;
  readonly subscribeNoRadio: Locator;
  readonly privacyPolicyCheckbox: Locator;
  readonly continueButton: Locator;
  readonly successHeading: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);

    // Campos de informacion personal del formulario de registro.
    this.firstNameInput = page.locator(CSS.register.firstName);
    this.lastNameInput = page.locator(CSS.register.lastName);
    this.emailInput = page.locator(CSS.register.email);
    this.telephoneInput = page.locator(CSS.register.telephone);

    // Campos de credenciales: password y confirmacion.
    this.passwordInput = page.locator(CSS.register.password);
    this.confirmPasswordInput = page.locator(CSS.register.confirmPassword);

    // Radios y checkbox necesarios para completar el formulario.
    this.subscribeYesRadio = page.locator(CSS.register.subscribeYes);
    this.subscribeNoRadio = page.locator(CSS.register.subscribeNo);
    this.privacyPolicyCheckbox = page.locator(CSS.register.privacyPolicy);

    // Boton final y elementos que se usan para validar el exito.
    this.continueButton = page.getByRole('button', { name: ACCESSIBLE_NAMES.continue });
    this.successHeading = page.getByRole('heading', { name: ACCESSIBLE_NAMES.accountCreatedHeading });
    this.successMessage = page.locator('#content p').first();
  }

  /**
   * Abre directamente la pantalla de registro.
   */
  async open(): Promise<void> {
    await this.navigateTo(ROUTES.register);
  }

  /**
   * Diligencia todos los datos personales y de acceso.
   */
  async fillRegistrationForm(user: RegistrationUser): Promise<void> {
    // Cada fillField espera que el campo sea visible antes de escribir.
    await this.fillField(this.firstNameInput, user.firstName, 'First Name');
    await this.fillField(this.lastNameInput, user.lastName, 'Last Name');
    await this.fillField(this.emailInput, user.email, 'E-Mail');
    await this.fillField(this.telephoneInput, user.telephone, 'Telephone');
    await this.fillField(this.passwordInput, user.password, 'Password');
    await this.fillField(this.confirmPasswordInput, user.password, 'Password Confirm');
  }

  /**
   * Marca la preferencia de suscripcion al boletin.
   */
  async chooseNewsletterSubscription(subscribe: boolean): Promise<void> {
    // El booleano viene del Excel: true marca Yes, false marca No.
    const radio = subscribe ? this.subscribeYesRadio : this.subscribeNoRadio;
    await this.clickElement(radio, subscribe ? 'Newsletter Yes' : 'Newsletter No');
  }

  /**
   * Acepta la politica de privacidad cuando el dato de prueba lo solicita.
   */
  async acceptPrivacyPolicy(shouldAccept: boolean): Promise<void> {
    if (shouldAccept) {
      await this.clickElement(this.privacyPolicyCheckbox, 'Privacy Policy');
    }
  }

  /**
   * Envia el formulario de registro.
   */
  async submit(): Promise<void> {
    await this.clickElement(this.continueButton, 'Continue');
  }

  /**
   * Ejecuta el flujo completo de registro.
   */
  async register(user: RegistrationUser): Promise<void> {
    // Flujo de negocio completo para registrar un cliente en OpenCart.
    await this.open();
    await this.fillRegistrationForm(user);
    await this.chooseNewsletterSubscription(user.subscribe);
    await this.acceptPrivacyPolicy(user.privacyPolicy);
    await this.submit();
  }

  /**
   * Valida que OpenCart confirme la creacion de la cuenta.
   */
  async expectSuccessfulRegistration(): Promise<void> {
    // Primero se valida que OpenCart haya navegado a la ruta de exito.
    await expect(this.page).toHaveURL(/route=account\/success/);
    // Luego se valida contenido visible para comprobar que no fue solo redireccion.
    await expect(this.successHeading).toBeVisible();
    await expect(this.successMessage).toContainText(TEXTS.registerSuccess);
  }

  /**
   * Cierra la sesion del usuario creado para poder probar login despues.
   */
  async logout(): Promise<void> {
    // Se navega directo al logout para dejar el navegador sin sesion activa.
    await this.navigateTo(ROUTES.logout);
    await expect(this.page).toHaveURL(/route=account\/logout/);
    await expect(this.page.getByText(TEXTS.logoutSuccess)).toBeVisible();
  }
}
