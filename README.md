# M4GM Moodle Scraper

Scraper automatizado con **Playwright** y **Node.js** para extraer el contenido de cursos en [m4gm.com/moodle](https://m4gm.com/moodle) y exportarlo como un documento **Markdown estructurado**.

## Requisitos

- Node.js 18+
- npm

## Instalación

```bash
npm install
npx playwright install chromium
```

## Configuración

Edita el archivo `.env` con tus credenciales de Moodle:

```env
MOODLE_USER=tu_usuario
MOODLE_PASS=tu_contraseña
```

> En el archivo `configs.js` se debe indicar el url del que deseas extraer el contenido y el selector padre de los parráfos. El selector se obtiene inspeccionando la página en un navegador e identificando que elemento contiene la información deseada. 

## Uso

| Comando | Descripción |
|---------|-------------|
| `npm start` | Ejecuta el scraper. Si no hay sesión guardada, hace login primero. |
| `npm run fresh` | Elimina la sesión guardada y vuelve a hacer login desde cero. |

## Cómo funciona

1. En la **primera ejecución**, abre Chromium, hace login en Moodle y guarda la sesión en `state.json`.
2. En **ejecuciones posteriores**, reutiliza `state.json` directamente (sin repetir el login).
3. Navega al curso y extrae todos los headings (`h1`–`h6`) y párrafos (`<p>`) en orden de aparición.
4. Genera el archivo `output.md` con el contenido estructurado en Markdown.

> El navegador corre en modo **visible** (`headless: false`) para que puedas ver el proceso en tiempo real.

## Estructura del proyecto

```
├── index.js       # Orquestador principal
├── config.js      # URLs, selectores y configuración
├── src/
│   ├── auth.js    # Login y gestión de sesión (storageState)
│   └── scraper.js # Navegación, extracción y generación del Markdown
├── .env           # Credenciales (no subir a git)
├── state.json     # Sesión guardada, se genera automáticamente
└── output.md      # Contenido extraído, se genera automáticamente
```
