# Hindi Translations

Use Hindi in Devanagari script for reader-facing text in `hi`. Preserve code identifiers and official names such as Actix Web. See the [shared translation guide](../README.md) for the catalog layout, shared rules, and update workflow.

## Scope

Hindi currently covers the Welcome page, the homepage hero and highlights sections, navigation and documentation sidebar labels, and Docusaurus interface labels. The rest of the homepage and all other pages use English content.

- Translate `docs/welcome.md` in `docusaurus-plugin-content-docs/current/welcome.md`.
- Translate homepage hero and highlights messages and Docusaurus interface labels in `code.json`.
- Translate navigation and documentation sidebar labels in `docusaurus-theme-classic/navbar.json` and `docusaurus-plugin-content-docs/current.json`.
- Translate configuration messages from `src/data/site-messages.json` in `site.json`.

Use `just preview hi` to preview the site at `/hi/`.

## Usage Notes

- Use polite formal address (`आप`) consistently in documentation prose and error messages.
- Keep crate names (`actix`, `actix-web`, `actix-cors`) and API types (`Arbiter`, `SyncArbiter`) unchanged.
- Because `Intl.PluralRules("hi")` maps both `0` and `1` to the `one` category, keep the numeric placeholder (such as `{count}` or `{readingTime}`) in the singular branch of Docusaurus pluralized messages instead of hardcoding `1` or `एक`.
