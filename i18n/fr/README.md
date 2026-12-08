# French Translations

Use French for reader-facing text in `fr`. Preserve code identifiers and official names such as Actix Web. See the [shared translation guide](../README.md) for the catalog layout, shared rules, and update workflow.

## Scope

French currently covers the Welcome page, the homepage hero section, navigation and documentation sidebar labels, and Docusaurus interface labels. The rest of the homepage and all other pages use English content.

- Translate `docs/welcome.md` in `docusaurus-plugin-content-docs/current/welcome.md`.
- Translate homepage hero messages and Docusaurus interface labels in `code.json`.
- Translate navigation and documentation sidebar labels in `docusaurus-theme-classic/navbar.json` and `docusaurus-plugin-content-docs/current.json`.
- Translate configuration messages from `src/data/site-messages.json` in `site.json`.

These files are prepared for a future `/fr/` site. The current site build and the `just i18n-check` and `just i18n-check-build` recipes do not include this locale.

## Usage Notes

- Use formal address (`vous`) consistently in documentation prose and error messages, and use infinitives for UI actions.
- Keep crate names (`actix`, `actix-web`, `actix-cors`) and API types (`Arbiter`, `SyncArbiter`) unchanged; use French terms for general concepts (`Acteur`, `Adresse`, `Contexte`) and `étiquette` for tags.
- Because `Intl.PluralRules("fr")` maps both `0` and `1` to the `one` category, keep the numeric placeholder (such as `{count}` or `{readingTime}`) in the singular branch of Docusaurus pluralized messages instead of hardcoding `1` or `Un`.
