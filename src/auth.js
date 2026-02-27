/**
 * src/auth.js
 * Módulo de autenticación.
 *
 * Responsabilidades:
 *  1. Verificar si ya existe una sesión guardada (state.json).
 *  2. Si existe, reutilizarla sin hacer login nuevamente.
 *  3. Si no existe (o la sesión expiró), realizar el proceso de login y guardar
 *     la nueva sesión en state.json via storageState.
 */

const fs = require("fs");
const { chromium } = require("playwright");
const config = require("../config");

/**
 * Comprueba si el archivo state.json existe en disco.
 * @returns {boolean}
 */
function sessionExists() {
  return fs.existsSync(config.paths.storageState);
}

/**
 * Realiza el login en Moodle y guarda la sesión en state.json.
 * Abre un contexto de navegador SIN storageState previo.
 */
async function performLogin() {
  console.log("[Auth] No se encontró sesión guardada. Iniciando login...");

  // Validar que las credenciales estén definidas
  if (!config.credentials.username || !config.credentials.password) {
    throw new Error(
      "Faltan credenciales. Define MOODLE_USER y MOODLE_PASS en el archivo .env"
    );
  }

  // Lanzar el navegador en modo visual
  const browser = await chromium.launch({
    headless: config.browser.headless,
    slowMo: config.browser.slowMo,
  });

  // Crear un contexto limpio (sin sesión previa)
  const context = await browser.newContext();
  const page = await context.newPage();

  // --- Paso 1: Navegar a la página de login ---
  console.log(`[Auth] Navegando a: ${config.urls.login}`);
  await page.goto(config.urls.login, { waitUntil: "domcontentloaded" });

  // --- Paso 2: Completar el formulario de login ---
  console.log("[Auth] Ingresando credenciales...");
  await page.fill(config.selectors.username, config.credentials.username);
  await page.fill(config.selectors.password, config.credentials.password);

  // --- Paso 3: Hacer clic en el botón de login y esperar navegación ---
  console.log("[Auth] Enviando formulario de login...");
  await Promise.all([
    page.waitForNavigation({ timeout: config.timeouts.navigation }),
    page.click(config.selectors.loginBtn),
  ]);

  // Pequeña pausa para que la sesión se estabilice en el navegador
  await page.waitForTimeout(config.timeouts.afterLogin);

  // --- Paso 4: Guardar la sesión en state.json ---
  console.log(`[Auth] Guardando sesión en: ${config.paths.storageState}`);
  await context.storageState({ path: config.paths.storageState });

  // Cerrar el contexto y el navegador después de guardar la sesión
  await context.close();
  await browser.close();

  console.log("[Auth] Login completado y sesión guardada con éxito.");
}

/**
 * Punto de entrada del módulo auth:
 *  - Si ya existe state.json, omite el login.
 *  - Si no existe, realiza el login y genera state.json.
 */
async function ensureAuthenticated() {
  if (sessionExists()) {
    console.log(
      `[Auth] Sesión encontrada en '${config.paths.storageState}'. Usando sesión guardada.`
    );
    return;
  }

  await performLogin();
}

module.exports = { ensureAuthenticated };
