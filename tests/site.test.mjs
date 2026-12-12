import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve("dist");
const PUBLIC_DIR = path.resolve("public");
const RECIPES_DIR = path.resolve("src/content/recipes");
const PANTRY_FILE = path.resolve("src/data/pantry.ts");

function walkHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(fullPath));
    } else if (entry.name.endsWith(".html")) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractPantryIds(content, filename) {
  const inlineMatch = content.match(/^pantryIds:\s*(\[[^\]]*\])/m);
  if (inlineMatch) {
    return JSON.parse(inlineMatch[1]);
  }
  const blockMatch = content.match(/^pantryIds:\s*\n((?:\s+-\s+.*\n?)+)/m);
  if (blockMatch) {
    return blockMatch[1]
      .trim()
      .split("\n")
      .map((line) => line.replace(/^\s*-\s+/, "").replace(/^["']|["']$/g, "").trim());
  }
  assert.fail(`${filename} is missing pantryIds frontmatter`);
}

test("All recipe markdown files reference valid pantryIds and existing local images", () => {
  const pantrySource = fs.readFileSync(PANTRY_FILE, "utf8");
  const validIds = new Set(
    [...pantrySource.matchAll(/"([a-z0-9-]+)":\s*\{/g)].map((m) => m[1])
  );
  assert.ok(validIds.size > 0, "Expected PANTRY_CATALOG to define product IDs");

  const recipeFiles = fs.readdirSync(RECIPES_DIR).filter((f) => f.endsWith(".md"));
  assert.ok(recipeFiles.length > 0, "Expected at least one recipe markdown file");

  for (const file of recipeFiles) {
    const content = fs.readFileSync(path.join(RECIPES_DIR, file), "utf8");
    const ids = extractPantryIds(content, file);
    for (const id of ids) {
      assert.ok(validIds.has(id), `${file} references unknown pantryId "${id}"`);
    }

    const imageMatch = content.match(/^image:\s*["']?([^"'\n]+)["']?/m);
    if (imageMatch) {
      const imgPath = imageMatch[1].trim();
      if (imgPath.startsWith("/")) {
        const localFile = path.join(PUBLIC_DIR, imgPath);
        assert.ok(fs.existsSync(localFile), `${file} references missing image file: public${imgPath}`);
      }
    }
  }
});

test("Built dist/ directory contains required pages, sitemap.xml, and robots.txt", () => {
  assert.ok(fs.existsSync(DIST_DIR), "dist/ folder missing — run npm run build first");
  const required = [
    "index.html",
    "about/index.html",
    "pantry-101/index.html",
    "privacy-policy/index.html",
    "cheat-sheet/index.html",
    "sitemap.xml",
    "robots.txt",
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(DIST_DIR, rel)), `Missing built file: dist/${rel}`);
  }

  const robotsTxt = fs.readFileSync(path.join(DIST_DIR, "robots.txt"), "utf8");
  assert.ok(robotsTxt.includes("Sitemap:"), "dist/robots.txt is missing Sitemap directive");
});

test("Zero broken internal links and complete navigation across all built HTML pages", () => {
  const htmlFiles = walkHtmlFiles(DIST_DIR);
  const allowedRuntimeRoutes = new Set(["/api/geo", "/api/subscribe", "/sitemap.xml", "/robots.txt"]);

  for (const filePath of htmlFiles) {
    const html = fs.readFileSync(filePath, "utf8");
    const relPage = path.relative(DIST_DIR, filePath);

    assert.ok(html.includes("<header"), `${relPage} is missing <header> navigation`);
    assert.ok(html.includes("<footer"), `${relPage} is missing <footer> navigation`);
    assert.ok(html.includes('href="/pantry-101"'), `${relPage} is missing /pantry-101 link`);
    assert.ok(html.includes('href="/cheat-sheet"'), `${relPage} is missing /cheat-sheet link`);
    assert.ok(html.includes('href="/about"'), `${relPage} is missing /about link`);
    assert.ok(html.includes('href="/privacy-policy"'), `${relPage} is missing /privacy-policy link`);
    assert.ok(!html.includes("YOUR_NEWSLETTER_FORM_ACTION_URL"), `${relPage} still has placeholder form action`);

    const hrefMatches = [...html.matchAll(/href="([^"]*)"/g)];
    for (const [, rawHref] of hrefMatches) {
      assert.notEqual(rawHref.trim(), "", `${relPage} contains an empty href=""`);
      assert.notEqual(rawHref.trim(), "#", `${relPage} contains a placeholder href="#"`);

      if (rawHref.startsWith("/")) {
        const cleanPath = rawHref.split("#")[0].split("?")[0];
        if (allowedRuntimeRoutes.has(cleanPath)) continue;

        const asExact = path.join(DIST_DIR, cleanPath);
        const asIndex = path.join(DIST_DIR, cleanPath, "index.html");
        const exists =
          (fs.existsSync(asExact) && fs.statSync(asExact).isFile()) ||
          fs.existsSync(asIndex);

        assert.ok(exists, `${relPage} has broken internal link: ${rawHref}`);
      }
    }
  }
});

test("Every recipe page includes valid Recipe JSON-LD schema and affiliate disclosure", () => {
  const recipeHtmlFiles = walkHtmlFiles(path.join(DIST_DIR, "recipes"));
  const sitemapXml = fs.readFileSync(path.join(DIST_DIR, "sitemap.xml"), "utf8");

  assert.ok(recipeHtmlFiles.length > 0, "Expected built recipe HTML pages in dist/recipes/");

  for (const filePath of recipeHtmlFiles) {
    const html = fs.readFileSync(filePath, "utf8");
    const relPage = path.relative(DIST_DIR, filePath);
    const slug = path.basename(path.dirname(filePath));

    assert.ok(
      html.includes("This recipe contains affiliate links"),
      `${relPage} is missing affiliate disclosure`
    );

    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `${relPage} is missing JSON-LD structured data`);
    const schema = JSON.parse(ldMatch[1]);
    assert.equal(schema["@type"], "Recipe", `${relPage} JSON-LD @type must be Recipe`);
    assert.ok(schema.recipeIngredient.length > 0, `${relPage} JSON-LD missing ingredients`);
    assert.ok(schema.recipeInstructions.length > 0, `${relPage} JSON-LD missing instructions`);

    assert.ok(
      sitemapXml.includes(`/recipes/${slug}</loc>`),
      `sitemap.xml is missing /recipes/${slug}`
    );
  }
});
