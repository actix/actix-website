# Translations

English is the source language. Each translation has its own `i18n/<locale>/` directory.
Read that directory's `README.md` for its scope and terminology.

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

Keep all guidance, catalogs, and translated content for a language in its locale directory.
When adding a language, add its guide there. This shared guide does not list individual languages.

`code.json` contains React messages. Plugin and theme JSON files contain sidebar and navigation labels.
`site.json` translates configuration messages from `src/data/site-messages.json`.
Translated Markdown files follow the source directory structure within the corresponding content plugin directory.
Add only files for maintained translations. Docusaurus loads the English source when a translated Markdown file is absent.

## Shared Rules

Keep document IDs, filenames, slugs, explicit heading IDs, code identifiers, and official names unchanged.
Keep stable message IDs in `<Translate>` and `translate()` calls, and preserve placeholders such as `{command}`.
Import Rust examples and version values from the shared sources.
Use trailing slashes in page URLs and locale-prefixed links for pages in other sections, such as `/<locale>/community/crates/`.
Use relative Markdown links within the same section.

## Update a Translation

Replace `<locale>` in commands with the locale directory name.

1. Read the locale's guide and update the translation when its English source changes. Check technical meaning against the source.
2. Run `just i18n-write <locale>` after adding React messages or navigation labels. This writes message IDs and default text into the locale's catalogs. Translate new messages. Remove generated catalog files for sections that remain in English.
3. Preview with `just preview <locale>`. The development server runs one locale at a time. Test search against a production build.
4. Run the validation commands below from the repository root.

## Validation Commands

1. `just i18n-test` runs the automated tests for the translation checker, language-switcher URLs, and sitemap URL matching. The checker tests use temporary sample files.
2. `just i18n-check` checks the repository's translated files against the English sources. It recreates the Git-ignored English catalogs in `i18n/en/` and reports empty translations, missing or obsolete keys, changed placeholders or route fields, and translated files whose source was removed. Entire pages and catalogs can use the English fallback.
3. `pnpm run build` generates the production site for all configured locales. Then run `just i18n-check-build` to check the generated routes, links, anchors, metadata, edit links, fallback content, and search indexes. Run the build again after editing the site so this check reads current output.
