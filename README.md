# Catálogo Mundial 2026 - Jerseys

Página temporal y gratuita para publicar en GitHub Pages.

## Qué incluye
- Categorías: Selecciones, Liga MX, Premier League, LaLiga, Serie A, Bundesliga, Sudaderas y Rompevientos.
- Buscador.
- Filtros.
- Botón de WhatsApp a +52 990 101 4817.
- Archivo `scraper.mjs` para intentar actualizar `catalog.json` automáticamente desde Yupoo.
- GitHub Action gratis cada 12 horas y también manual.

## Publicar gratis
1. Crea un repositorio en GitHub llamado `catalogo-jerseys`.
2. Sube todos estos archivos.
3. Entra a Settings > Pages.
4. En Source selecciona `Deploy from branch`.
5. Branch: `main`; Folder: `/root`.
6. Guarda.
7. Tu link quedará como: `https://TUUSUARIO.github.io/catalogo-jerseys/`.

## Actualización automática
En GitHub entra a Actions > Actualizar catálogo Yupoo > Run workflow.
También se ejecuta cada 12 horas.

## Nota importante
Si Yupoo bloquea el acceso, cambia su estructura, pide contraseña en algún álbum o impide hotlink de imágenes, la actualización automática puede fallar. En ese caso puedes editar manualmente `catalog.json` sin tocar la página.
