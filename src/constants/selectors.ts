/**
 * Archivo de constantes centralizadas.
 *
 * Mantener rutas, textos y selectores en un solo lugar evita que los tests
 * queden acoplados a detalles repetidos de la interfaz. Si OpenCart cambia
 * un id o un texto, el mantenimiento se hace aqui y no en todos los specs.
 */

export const ROUTES = {
  // Rutas principales usadas por los Page Objects.
  home: '/',
  register: 'index.php?route=account/register',
  login: 'index.php?route=account/login',
  account: 'index.php?route=account/account',
  logout: 'index.php?route=account/logout',
  search: 'index.php?route=product/search',
  cart: 'index.php?route=checkout/cart'
} as const;

export const ACCESSIBLE_NAMES = {
  // Textos accesibles usados con getByRole, recomendados por Playwright.
  continue: /^Continue$/i,
  login: /^Login$/i,
  addToCart: /Add to Cart/i,
  shoppingCart: /Shopping Cart/i,
  myAccountHeading: /^My Account$/i,
  accountCreatedHeading: /^Account$/i
} as const;

export const PLACEHOLDERS = {
  // Placeholder del campo de busqueda global.
  search: /Search/i
} as const;

export const TEXTS = {
  // Mensajes visibles que confirman acciones importantes del sistema.
  registerSuccess: /Congratulations! Your new account has been successfully created!/i,
  logoutSuccess: /You have been logged off your account/i,
  invalidLoginWarning: /Warning: No match for E-Mail Address and\/or Password\./i,
  addToCartSuccess: /Success: You have added/i
} as const;

export const CSS = {
  // Selectores CSS usados cuando OpenCart no ofrece un rol/nombre accesible claro.
  register: {
    firstName: '#input-firstname',
    lastName: '#input-lastname',
    email: '#input-email',
    telephone: '#input-telephone',
    password: '#input-password',
    confirmPassword: '#input-confirm',
    subscribeYes: 'input[name="newsletter"][value="1"]',
    subscribeNo: 'input[name="newsletter"][value="0"]',
    privacyPolicy: 'input[name="agree"]'
  },
  login: {
    email: '#input-email',
    password: '#input-password',
    warning: '.alert-danger'
  },
  search: {
    // OpenCart usa un boton de busqueda con icono; CSS es el selector mas estable aqui.
    button: '#search button',
    productCard: '.product-thumb',
    successAlert: '.alert-success'
  },
  cart: {
    // Filas del grid del carrito y campo de cantidad dentro de cada fila.
    tableRows: '#content form table tbody tr',
    quantityInput: 'input[name*="quantity"]'
  }
} as const;
