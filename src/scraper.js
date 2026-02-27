/**
 * src/scraper.js
 * Módulo de scraping.
 *
 * Responsabilidades:
 *  1. Abrir el navegador con la sesión guardada (storageState).
 *  2. Navegar a la URL del curso.
 *  3. Esperar a que el contenido principal cargue.
 *  4. Extraer todos los párrafos <p> del contenido principal.
 *  5. Mostrar el texto extraído en la consola.
 */

const { chromium } = require("playwright");
const config = require("../config");

/**
 * Extrae y muestra en consola todos los párrafos <p> del contenido
 * principal del curso en Moodle.
 */
async function scrapeCourse() {
  console.log("[Scraper] Iniciando navegador con sesión guardada...");

  // --- Paso 1: Lanzar el navegador ---
  const browser = await chromium.launch({
    headless: config.browser.headless,
    slowMo: config.browser.slowMo,
  });

  // Crear el contexto de navegador CARGANDO la sesión guardada en state.json.
  // Esto evita tener que hacer login nuevamente.
  const context = await browser.newContext({
    storageState: config.paths.storageState,
  });

  const page = await context.newPage();

  try {
    // --- Paso 2: Navegar al curso ---
    console.log(`[Scraper] Navegando al curso: ${config.urls.course}`);
    await page.goto(config.urls.course, {
      waitUntil: "domcontentloaded",
      timeout: config.timeouts.navigation,
    });

    // --- Paso 3: Esperar a que el contenido principal del curso esté visible ---
    console.log(
      `[Scraper] Esperando que cargue el contenido (selector: '${config.selectors.courseContent}')...`
    );
    await page.waitForSelector(config.selectors.courseContent, {
      timeout: config.timeouts.navigation,
    });

    // Pausa adicional para asegurar que el contenido dinámico se haya renderizado
    await page.waitForTimeout(config.timeouts.afterNavigate);

    // --- Paso 4: Extraer todos los párrafos <p> dentro del contenido principal ---
    console.log("[Scraper] Extrayendo párrafos <p> del contenido del curso...");

    const paragraphs = await page.$$eval(
      // Selector: todos los <p> dentro del contenedor principal de Moodle
      `${config.selectors.courseContent} p`,
      (elements) =>
        elements
          // Obtener el texto de cada párrafo y limpiar espacios en blanco
          .map((el) => el.innerText.trim())
          // Filtrar párrafos vacíos
          .filter((text) => text.length > 0)
    );

    // --- Paso 5: Mostrar los resultados en consola ---
    if (paragraphs.length === 0) {
      console.log(
        "[Scraper] No se encontraron párrafos <p> en el contenido principal."
      );
    } else {
      console.log(
        `\n[Scraper] Se encontraron ${paragraphs.length} párrafo(s):\n`
      );
      console.log("=".repeat(60));

      paragraphs.forEach((text, index) => {
        console.log(`[${index + 1}] ${text}`);
        console.log("-".repeat(60));
      });
    }
  } catch (error) {
    // Capturar errores de navegación o extracción
    console.error("[Scraper] Error durante el scraping:", error.message);

    // Si la sesión expiró, sugerir al usuario eliminar state.json para re-autenticar
    if (error.message.includes("Timeout") || error.message.includes("selector")) {
      console.warn(
        "[Scraper] Consejo: Si el problema persiste, elimina 'state.json' para forzar un nuevo login."
      );
    }

    throw error;
  } finally {
    // Siempre cerrar el contexto y el navegador al terminar
    console.log("\n[Scraper] Cerrando navegador...");
    await context.close();
    await browser.close();
  }
}

module.exports = { scrapeCourse };
