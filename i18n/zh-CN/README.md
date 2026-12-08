# Simplified Chinese Translations

Use Simplified Chinese for reader-facing text in `zh-CN`. Preserve code identifiers and official names such as Actix Web. See the [shared translation guide](../README.md) for the catalog layout, shared rules, and update workflow.

## Scope

Simplified Chinese currently covers the Welcome page, the homepage hero section, navigation and documentation sidebar labels, and Docusaurus interface labels. The rest of the homepage and all other pages use English content.

- Translate `docs/welcome.md` in `docusaurus-plugin-content-docs/current/welcome.md`.
- Translate homepage hero messages and Docusaurus interface labels in `code.json`.
- Translate navigation and documentation sidebar labels in `docusaurus-theme-classic/navbar.json` and `docusaurus-plugin-content-docs/current.json`.
- Translate configuration messages from `src/data/site-messages.json` in `site.json`.

These files are prepared for a future `/zh-CN/` site. The current site build and the `just i18n-check` and `just i18n-check-build` recipes do not include this locale.
