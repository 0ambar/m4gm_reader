/**
 * index.js  —  Punto de entrada principal del scraper.
 *
 * Flujo de ejecución:
 *  1. Verificar si existe una sesión guardada (state.json).
 *     - Si NO existe: realizar login y guardar sesión.
 *     - Si existe: usar la sesión directamente.
 *  2. Navegar al curso y extraer los párrafos <p> del contenido.
 */

const { ensureAuthenticated } = require("./src/auth");
const { scrapeCourse } = require("./src/scraper");

async function main() {
  console.log("=".repeat(60));
  console.log("  M4GM Moodle Scraper  ");
  console.log("=".repeat(60));

  // --- Paso 1: Autenticación (login o reutilización de sesión) ---
  await ensureAuthenticated();

  // --- Paso 2: Scraping del curso ---
  await scrapeCourse();

  console.log("\n[Main] Proceso completado.");
}

// Ejecutar y capturar errores no controlados
main().catch((error) => {
  console.error("\n[Main] Error fatal:", error.message);
  process.exit(1);
});
