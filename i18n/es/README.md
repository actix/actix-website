# Spanish Translations

Spanish uses the `es` locale and the `/es/` URL prefix. Use general Spanish that readers across regions can understand. See the [shared translation guide](../README.md) for shared rules and the update workflow.

## Scope

Spanish currently covers the Welcome page, the homepage hero and highlights sections, navigation and documentation sidebar labels, and Docusaurus interface labels. The rest of the homepage and all other pages use English content.

- Translate `docs/welcome.md` in `docusaurus-plugin-content-docs/current/welcome.md`.
- Translate homepage hero and highlights messages and Docusaurus interface labels in `code.json`.
- Translate navigation and documentation sidebar labels in `docusaurus-theme-classic/navbar.json` and `docusaurus-plugin-content-docs/current.json`.
- Translate configuration messages from `src/data/site-messages.json` in `site.json`.

## Terminology

- **Actix Web:** Keep the project name unchanged.
- **handler:** manejador.
- **extractor:** extractor.
- **request:** solicitud.
- **response:** respuesta.
- **application state:** estado de la aplicación.
- **scope:** ámbito.
- **guard:** guarda.
- **worker thread:** hilo de trabajo.
- **graceful shutdown:** apagado ordenado.
- **middleware, crate, and runtime API identifiers:** Keep official spellings. Explain them in Spanish when needed.

## Search and Routing

Run `just i18n-check` to validate the Spanish files against their English sources.

Local search uses `docusaurus-lunr-search` with its English interface. The Spanish index uses Spanish and English tokenization (`es` and `en`) so API names remain searchable.

URLs use trailing slashes so language-switcher links resolve reliably. Automated tests in `scripts/locale-links.test.mjs` cover the homepage and nested documentation pages with and without trailing slashes. The build check (`just i18n-check-build`) verifies Spanish route coverage, language metadata, sitemap entries, internal links, heading anchors, localized edit links, English fallback content, and search index isolation. Netlify uses `static/_redirects` to serve `/es/404.html` for missing Spanish routes.
