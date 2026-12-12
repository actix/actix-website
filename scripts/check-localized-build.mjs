import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { hasSitemapUrl } from "./sitemap.mjs";

const require = createRequire(import.meta.url);
const lunr = require("lunr");

require("lunr-languages/lunr.stemmer.support")(lunr);
for (const language of ["es", "de", "fr", "zh", "hi"]) {
  require(`lunr-languages/lunr.${language}`)(lunr);
}
require("lunr-languages/lunr.multi")(lunr);

lunr.tokenizer.separator = /[\s\-/]+/;

const buildDirectory = path.resolve("build");
const pages = new Map();

for (const file of fs
  .readdirSync(buildDirectory, { recursive: true })
  .filter((file) => file.endsWith(".html"))) {
  pages.set(file, fs.readFileSync(path.join(buildDirectory, file), "utf8"));
}

function pageFor(url) {
  const route = decodeURIComponent(url.pathname).replace(/^\//, "").replace(/\/$/, "");

  return [`${route}.html`, `${route}/index.html`, route === "" ? "index.html" : route].find(
    (candidate) => pages.has(candidate),
  );
}

const locales = Object.keys(JSON.parse(fs.readFileSync("src/data/locales.json", "utf8")));
const translations = locales.filter((locale) => locale !== "en");
let translatedPages = 0;

for (const locale of translations) {
  for (const [file, html] of pages) {
    if (translations.includes(file.split("/")[0]) || fs.existsSync(path.join("static", file)))
      continue;

    const translatedFile = `${locale}/${file}`;
    const translated = pages.get(translatedFile);

    assert.ok(translated, `Missing ${locale} route for ${file}`);
    assert.match(html, /<html[^>]+lang="en"/, file);
    assert.match(translated, new RegExp(`<html[^>]+lang="${locale}"`, "i"), translatedFile);

    const suffix = file.replace(/index\.html$/, "");
    const route = `/${locale}/${suffix}`;

    if (file !== "404.html") {
      for (const language of locales) {
        const alternate = language === "en" ? `/${suffix}` : `/${language}/${suffix}`;
        assert.match(
          translated,
          new RegExp(`<a href="${alternate}"[^>]* lang="${language}"`),
          translatedFile,
        );
        assert.match(
          translated,
          new RegExp(`rel="alternate"[^>]+hreflang="${language}"`, "i"),
          translatedFile,
        );
      }
      assert.ok(
        translated.includes(`rel="canonical" href="https://actix.rs${route}"`),
        translatedFile,
      );
    }

    for (const [tag, href] of [...translated.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>/g)].map(
      (match) => [match[0], match[1]],
    )) {
      const url = new URL(href.replaceAll("&amp;", "&"), `https://actix.rs${route}`);

      if (url.origin !== "https://actix.rs") continue;

      const target = pageFor(url);

      if (!target) {
        assert.ok(
          fs.existsSync(path.join(buildDirectory, decodeURIComponent(url.pathname))),
          `Broken link in ${translatedFile}: ${href}`,
        );
        continue;
      }

      if (file === "index.html" || file === "docs/index.html") {
        assert.ok(
          url.pathname === `/${locale}` ||
            url.pathname.startsWith(`/${locale}/`) ||
            locales.some((language) => tag.includes(`lang="${language}"`)),
          `Link leaves ${locale} in ${translatedFile}: ${href}`,
        );
      }

      if (url.hash) {
        const id = decodeURIComponent(url.hash.slice(1));

        assert.ok(
          pages.get(target).includes(`id="${id}"`),
          `Broken anchor in ${translatedFile}: ${href}`,
        );
      }
    }

    translatedPages += 1;
  }
  const sitemap = fs.readFileSync(path.join(buildDirectory, locale, "sitemap.xml"), "utf8");
  assert.ok(hasSitemapUrl(sitemap, `https://actix.rs/${locale}/docs/`));
}

for (const [prefix, term, expectedPage] of [
  ["", "requests", "/docs/extractors/"],
  ["/es", "bienvenido", "/es/docs/"],
  ["/de", "willkommen", "/de/docs/"],
  ["/fr", "bienvenue", "/fr/docs/"],
  ["/zh-CN", "欢迎", "/zh-CN/docs/"],
  ["/zh-CN", "requests", "/zh-CN/docs/extractors/"],
  ["/hi", "स्वागत", "/hi/docs/"],
  ["/hi", "requests", "/hi/docs/extractors/"],
]) {
  const { searchDocs: documents } = JSON.parse(
    fs.readFileSync(path.join(buildDirectory, prefix, "search-doc.json"), "utf8"),
  );

  assert.ok(documents.length > 0, `Empty search index: ${prefix}`);
  assert.ok(
    documents.every((doc) =>
      prefix ? doc.url.startsWith(`${prefix}/`) : !translations.includes(doc.url.split("/")[1]),
    ),
    `Mixed search locales: ${prefix}`,
  );
  assert.ok(
    documents.every((doc) => !doc.url.includes("/docs/actix")),
    `Archived content is indexed: ${prefix}`,
  );

  const index = lunr.Index.load(
    JSON.parse(fs.readFileSync(path.join(buildDirectory, prefix, "lunr-index.json"), "utf8")),
  );
  const matches = index.search(term).map((result) => documents[Number(result.ref)]);

  assert.ok(
    matches.some((doc) => new URL(doc.url, "https://actix.rs").pathname === expectedPage),
    `Search cannot find ${expectedPage} for ${term}`,
  );
}

const spanishHome = pages.get("es/index.html");
const spanishWelcome = pages.get("es/docs/index.html");

assert.ok(spanishHome.includes("Actix Web es un framework web"));
assert.ok(spanishHome.includes("Primeros pasos"));
assert.ok(spanishHome.includes("Pausar la animación"));
assert.ok(spanishHome.includes("Fuerte seguridad de tipos"));
assert.ok(!spanishHome.includes("Strong Type Safety"));
assert.ok(spanishHome.includes("Powerful Extractors"));
assert.ok(spanishHome.includes("Copy command:"));
assert.ok(!spanishHome.includes("Extractores Potentes"));
assert.ok(spanishWelcome.includes("Bienvenido a Actix Web"));
assert.ok(pages.get("es/docs/whatis/index.html").includes("What Is Actix Web"));
assert.ok(pages.get("es/docs/getting-started/index.html").includes("Installing Rust"));
assert.ok(
  pages.get("es/docs/extractors/index.html").includes("Type-Safe Request Information Extraction"),
);
assert.ok(
  spanishWelcome.includes("/edit/main/i18n/es/docusaurus-plugin-content-docs/current/welcome.md"),
);
assert.ok(
  pages.get("es/docs/getting-started/index.html").includes("/edit/main/docs/getting-started.md"),
);
assert.ok(
  pages
    .get(pageFor(new URL("https://actix.rs/es/community")))
    .includes("/edit/main/community/index.md"),
);

console.log(
  `Checked ${translatedPages} locale routes, English fallback, internal links, anchors, metadata, edit links, and all search indexes.`,
);
