_list:
    @just --list

# Preview the site locally.
preview locale="en":
    pnpm start --locale {{locale}}

# Extract UI messages into the selected locale's catalogs for translation.
i18n-write locale:
    pnpm run write-translations --locale {{quote(locale)}}

# Test the translation checker, language-switcher URLs, and sitemap URL matching.
i18n-test:
    pnpm run test:i18n

# Compare translated files with their English sources for missing keys, placeholders, and route changes.
i18n-check:
    pnpm run i18n:check

# Check routes, links, metadata, fallback content, and search indexes after running pnpm run build.
i18n-check-build:
    pnpm run i18n:check-build

# Tests examples.
test:
    cd examples && cargo test

# Format project.
fmt:
    oxfmt

# Update the saved stars, crate downloads, and latest Actix Web release.
update-project-activity:
    node scripts/update-project-activity.mjs
