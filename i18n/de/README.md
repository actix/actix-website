# German Translations

Use German for reader-facing text in `de`. Preserve code identifiers and official names such as Actix Web. See the [shared translation guide](../README.md) for the catalog layout, shared rules, and update workflow.

## Scope

German currently covers the Welcome page, the homepage hero and highlights sections, navigation and documentation sidebar labels, and Docusaurus interface labels. The rest of the homepage and all other pages use English content.

- Translate `docs/welcome.md` in `docusaurus-plugin-content-docs/current/welcome.md`.
- Translate homepage hero and highlights messages and Docusaurus interface labels in `code.json`.
- Translate navigation and documentation sidebar labels in `docusaurus-theme-classic/navbar.json` and `docusaurus-plugin-content-docs/current.json`.
- Translate configuration messages from `src/data/site-messages.json` in `site.json`.

Use `just preview de` to preview the site at `/de/`.

## Usage Notes

- Use informal address (`du`, lowercase) consistently in documentation prose and error messages, and use infinitives for UI actions.
- Keep crate names (`actix`, `actix-web`, `actix-cors`) and API types (`Arbiter`, `SyncArbiter`) unchanged; use German terms for general concepts (`Aktor`, `Adresse`, `Kontext`).
- Use two plural forms (`one|other`) in Docusaurus pluralized messages.
