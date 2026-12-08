# Translations

English is the source language for Actix Web documentation. Each translation lives in its own `i18n/<locale>/` directory. Read that directory's `README.md` for locale-specific scope, style, and terminology.

## File Structure

```text
i18n/
  README.md
  <locale>/
    README.md
    code.json
    site.json
    docusaurus-plugin-content-docs/
      current.json
      current/
        <document>.md
    docusaurus-theme-classic/
      navbar.json
```

Keep each language's guide, catalogs, and translated files in its own locale directory. When you add a language, add its `README.md` there instead of documenting individual languages in this shared guide.

- `code.json` contains React messages and Docusaurus interface labels.
- Plugin and theme JSON files contain sidebar and navigation labels.
- `site.json` translates configuration messages from `src/data/site-messages.json`.
- Translated Markdown files mirror the source directory structure inside the matching content plugin directory.

Add files only for maintained translations. When a translated Markdown file or catalog is absent, Docusaurus falls back to the English source.

## Shared Rules

- Keep `id`, `slug`, and `unlisted` frontmatter fields, filenames, explicit heading IDs, code identifiers, and official names (such as Actix Web) unchanged.
- Keep message IDs stable in `<Translate>` and `translate()` calls, and preserve placeholders such as `{command}`.
- Import Rust examples and version values from the shared sources.
- Use trailing slashes in page URLs and locale-prefixed links for pages in other sections, such as `/<locale>/community/crates/`.
- Use relative Markdown links within the same section.

## Update a Translation

Replace `<locale>` with the locale directory name. Commands that invoke Docusaurus (`just i18n-write` and `just preview`) require `<locale>` to be configured in `docusaurus.config.ts`.

1. Read the locale's `README.md`, then update the translation when its English source changes. Verify the technical meaning against the English source.
2. Run `just i18n-write <locale>` after adding React messages or navigation labels. This command writes message IDs and default English text into the locale's catalogs. Translate the new messages, and remove generated catalog files for sections that stay in English.
3. Preview the locale with `just preview <locale>`. The development server runs one locale at a time. To test search, run a production build.
4. Run the validation commands below from the repository root.

## Validation Commands

See the locale guide for the checks that apply to your translation.

1. `just i18n-test` runs the automated tests (`scripts/*.test.mjs`) for the translation checker, language-switcher URLs, and sitemap URL matching. The translation-checker tests use temporary sample files.
2. `just i18n-check` recreates the Git-ignored English catalogs in `i18n/en/` and checks translated files against the English sources (`scripts/check-translations.mjs`). It reports empty translations, missing or obsolete keys, changed placeholders, modified `id`, `slug`, or `unlisted` frontmatter fields, and translated files whose source was removed. Omitted pages and catalogs fall back to English.
3. `pnpm run build` builds the production site for all locales configured in `docusaurus.config.ts`. Then run `just i18n-check-build` (`scripts/check-localized-build.mjs`) to verify generated routes, language metadata, sitemap entries, internal links, heading anchors, localized edit links, English fallback content, and search indexes. Rebuild after editing the site so this check reads current output.
