/**
 * src/scraper.js
 * Módulo de scraping.
 *
 * Responsabilidades:
 *  1. Abrir el navegador con la sesión guardada (storageState).
 *  2. Navegar a la URL del curso.
 *  3. Esperar a que el contenido principal cargue.
 *  4. Extraer headings (h1-h6) y párrafos (<p>) en orden de aparición.
 *  5. Generar un archivo Markdown estructurado con el contenido extraído.
 */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const config = require("../config");

// Mapa de etiquetas HTML a prefijos Markdown
const HEADING_PREFIX = { h1: "#", h2: "##", h3: "###", h4: "####", h5: "#####", h6: "######" };

/**
 * Convierte un array de nodos { tag, text } a una cadena Markdown.
 * Los headings se convierten en títulos Markdown y los párrafos en texto plano.
 * @param {Array<{tag: string, text: string}>} nodes
 * @param {string} sourceUrl  URL de origen para incluir como referencia
 * @returns {string}  Contenido Markdown listo para guardar
 */
function buildMarkdown(nodes, sourceUrl) {
  const date = new Date().toISOString().split("T")[0];
  const lines = [
    `<!-- Generado automáticamente el ${date} -->`,
    `<!-- Fuente: ${sourceUrl} -->`,
    "",
  ];

  for (const { tag, text } of nodes) {
    if (HEADING_PREFIX[tag]) {
      // Heading → # Título
      lines.push(`${HEADING_PREFIX[tag]} ${text}`);
      lines.push(""); // línea en blanco tras cada heading
    } else {
      // Párrafo → texto plano seguido de línea en blanco
      lines.push(text);
      lines.push("");
    }
  }

  return lines.join("\n");
}

/**
 * Extrae headings y párrafos del contenido principal del curso,
 * construye un documento Markdown estructurado y lo guarda en disco.
 */
async function scrapeCourse() {
  console.log("[Scraper] Iniciando navegador con sesión guardada...");

  // --- Paso 1: Lanzar el navegador ---
  const browser = await chromium.launch({
    headless: config.browser.headless,
    slowMo: config.browser.slowMo,
  });

  // Crear contexto cargando la sesión guardada en state.json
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

    // --- Paso 3: Esperar a que el contenedor principal esté visible ---
    console.log(
      `[Scraper] Esperando contenido (selector: '${config.selectors.courseContent}')...`
    );
    await page.waitForSelector(config.selectors.courseContent, {
      timeout: config.timeouts.navigation,
    });

    // Pausa para que el contenido dinámico termine de renderizarse
    await page.waitForTimeout(config.timeouts.afterNavigate);

    // --- Paso 4: Extraer headings y párrafos en orden de aparición en el DOM ---
    console.log("[Scraper] Extrayendo headings y párrafos del contenido...");

    const nodes = await page.$$eval(
      `${config.selectors.courseContent} h1,
       ${config.selectors.courseContent} h2,
       ${config.selectors.courseContent} h3,
       ${config.selectors.courseContent} h4,
       ${config.selectors.courseContent} h5,
       ${config.selectors.courseContent} h6,
       ${config.selectors.courseContent} p`,
      (elements) =>
        // Reordenamos por posición real en el DOM para respetar la jerarquía visual
        [...elements]
          .sort((a, b) => {
            const pos = a.compareDocumentPosition(b);
            return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
          })
          .map((el) => ({
            tag: el.tagName.toLowerCase(),    // 'h1', 'h2', ..., 'p'
            text: el.innerText.trim(),
          }))
          .filter(({ text }) => text.length > 0) // descartar nodos vacíos
    );

    // --- Paso 5: Construir el documento Markdown ---
    if (nodes.length === 0) {
      console.log("[Scraper] No se encontró contenido en el selector indicado.");
      return;
    }

    const markdown = buildMarkdown(nodes, config.urls.course);

    // --- Paso 6: Guardar el archivo Markdown ---
    const outputPath = path.resolve(config.paths.output);
    fs.writeFileSync(outputPath, markdown, "utf-8");

    // Resumen en consola
    const headings = nodes.filter(({ tag }) => tag !== "p").length;
    const paragraphs = nodes.filter(({ tag }) => tag === "p").length;
    console.log(`\n[Scraper] Extracción completada:`);
    console.log(`  - Headings : ${headings}`);
    console.log(`  - Párrafos : ${paragraphs}`);
    console.log(`  - Archivo  : ${outputPath}`);

  } catch (error) {
    console.error("[Scraper] Error durante el scraping:", error.message);

    if (error.message.includes("Timeout") || error.message.includes("selector")) {
      console.warn(
        "[Scraper] Consejo: Si el problema persiste, elimina 'state.json' para forzar un nuevo login."
      );
    }

    throw error;
  } finally {
    console.log("\n[Scraper] Cerrando navegador...");
    await context.close();
    await browser.close();
  }
}

module.exports = { scrapeCourse };
