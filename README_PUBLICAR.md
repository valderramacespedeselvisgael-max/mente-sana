# Mente Sana — sitio web listo para publicar

Este paquete contiene la versión preparada para publicarse como sitio web estático.

## Archivos principales

- `index.html` — página principal.
- `styles.css` — diseño y adaptación a pantallas pequeñas.
- `script.js` — chatbot y módulos interactivos.
- `accessibility.js` — opciones de accesibilidad persistentes.
- `perrito.png` — mascota.
- `icon-512.png` — icono para navegador/PWA.
- `manifest.webmanifest` — instalación como aplicación web.
- `sw.js` — caché básica para mejorar la carga en visitas posteriores.
- `robots.txt` — permite rastreo de buscadores.

## Prueba local

Abre `index.html` para comprobar la interfaz. Para probar el modo instalable y el service worker, utiliza un servidor local o publica el proyecto; los navegadores bloquean esas funciones cuando se abre directamente con `file://`.

## Publicación

La carpeta puede subirse completa a un servicio de alojamiento estático como GitHub Pages, Netlify o Vercel. No requiere un backend para las funciones actuales porque el chatbot utiliza respuestas programadas en `script.js`.

## Nota importante

El chatbot es educativo. No diagnostica, no sustituye atención profesional y, ante una emergencia, el sitio indica buscar ayuda inmediata y llamar al 911 en México.
