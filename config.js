/**
 * config.js
 * Centraliza todas las URLs, selectores y rutas del proyecto.
 * Modifica este archivo para adaptar el scraper a otros cursos o plataformas.
 */

require("dotenv").config();

const config = {
  // --- Credenciales (leídas desde el archivo .env) ---
  credentials: {
    username: process.env.MOODLE_USER,
    password: process.env.MOODLE_PASS,
  },

  // --- URLs de la plataforma ---
  urls: {
    login: "https://m4gm.com/moodle/login/",
    course: "https://m4gm.com/moodle/mod/assign/view.php?id=1102",
  },

  // --- Selectores del formulario de login ---
  selectors: {
    username: "#username",
    password: "#password",
    loginBtn: "#loginbtn",
    // Selector CSS del contenido principal del curso en Moodle
    courseContent: "#intro",
  },

  // --- Rutas de archivos generados ---
  paths: {
    // Archivo donde se guarda la sesión autenticada
    storageState: "./state.json",
    // Archivo Markdown de salida con el contenido extraído
    output: "./output.md",
  },

  // --- Configuración del navegador ---
  browser: {
    headless: false, // false = modo visual (puedes ver el proceso)
    slowMo: 50,      // milisegundos de retraso entre acciones (útil para debug)
  },

  // --- Tiempos de espera (ms) ---
  timeouts: {
    navigation: 30_000,  // espera máxima para carga de página
    afterLogin: 2_000,   // pausa tras hacer login antes de guardar sesión
    afterNavigate: 2_000, // pausa tras navegar al curso
  },
};

module.exports = config;
