# M4GM Moodle Scraper

Scraper automatizado con **Playwright** y **Node.js** para extraer el contenido de cursos en [m4gm.com/moodle](https://m4gm.com/moodle).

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

## Uso

| Comando | Descripción |
|---------|-------------|
| `npm start` | Ejecuta el scraper. Si no hay sesión guardada, hace login primero. |
| `npm run fresh` | Elimina la sesión guardada y vuelve a hacer login desde cero. |

## Cómo funciona

1. En la **primera ejecución**, abre Chromium, hace login en Moodle y guarda la sesión en `state.json`.
2. En **ejecuciones posteriores**, reutiliza `state.json` directamente (sin repetir el login).
3. Navega al curso y extrae todos los párrafos `<p>` del contenido principal, mostrándolos en consola.

> El navegador corre en modo **visible** (`headless: false`) para que puedas ver el proceso en tiempo real.

## Estructura del proyecto

```
├── index.js       # Orquestador principal
├── config.js      # URLs, selectores y configuración
├── src/
│   ├── auth.js    # Login y gestión de sesión (storageState)
│   └── scraper.js # Navegación y extracción de contenido
├── .env           # Credenciales (no subir a git)
└── state.json     # Sesión guardada, se genera automáticamente
```
