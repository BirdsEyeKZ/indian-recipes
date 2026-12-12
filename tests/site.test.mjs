import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const DIST_DIR = fs.existsSync(path.resolve("dist/client/index.html"))
  ? path.resolve("dist/client")
  : path.resolve("dist");
const RECIPES_DIR = path.resolve("src/content/recipes");
const PUBLIC_DIR = path.resolve("public");

function walkHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results;
}

function resolveRouteToFile(routePath) {
  const clean = routePath.split("#")[0].split("?")[0];
  if (!clean || clean === "/") {
    return path.join(DIST_DIR, "index.html");
  }
  const trimmed = clean.replace(/^\/+|\/+$/g, "");
  const candidates = [
    path.join(DIST_DIR, trimmed, "index.html"),
    path.join(DIST_DIR, `${trimmed}.html`),
    path.join(DIST_DIR, trimmed),
    path.join(PUBLIC_DIR, trimmed),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

test("1. Core pages, Futura typography, custom spice-bowl favicon & SEO files exist", () => {
  assert.ok(fs.existsSync(DIST_DIR), `Build output directory missing at ${DIST_DIR}`);

  const coreRoutes = ["/", "/pantry-101", "/cheat-sheet", "/about", "/privacy-policy"];
  for (const route of coreRoutes) {
    const file = resolveRouteToFile(route);
    assert.ok(file && fs.existsSync(file), `Missing built page for route: ${route}`);
  }

  // Custom spice-bowl favicon
  assert.ok(fs.existsSync(path.join(PUBLIC_DIR, "favicon.svg")), "Missing public/favicon.svg");
  assert.ok(!fs.existsSync(path.join(PUBLIC_DIR, "favicon.ico")), "Legacy Astro favicon.ico should be removed");

  // Futura + Jost font configuration
  const cssContent = fs.readFileSync(path.resolve("src/styles/global.css"), "utf8");
  assert.match(cssContent, /"Futura"/, "global.css must configure Futura font family");

  const homeHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");
  assert.match(homeHtml, /rel="icon"/, "BaseLayout must render <link rel=\"icon\">");
  assert.match(homeHtml, /fonts\.googleapis\.com.*Jost/, "BaseLayout must load Jost geometric Futura fallback font");
  assert.match(homeHtml, /name="viewport"/, "Mobile viewport meta tag must be present");

  // robots.txt & sitemap XML
  const robotsPath = path.join(DIST_DIR, "robots.txt");
  assert.ok(fs.existsSync(robotsPath), "robots.txt must exist in build output");
  const robotsTxt = fs.readFileSync(robotsPath, "utf8");
  assert.match(robotsTxt, /sitemap.*\.xml/i, "robots.txt must reference sitemap XML");

  const sitemapFiles = fs
    .readdirSync(DIST_DIR)
    .filter((f) => /^sitemap.*\.xml$/i.test(f))
    .map((f) => fs.readFileSync(path.join(DIST_DIR, f), "utf8"))
    .join("\n");
  assert.ok(sitemapFiles.length > 0, "Sitemap XML must be generated in build output");
});

test("2. All recipes pass frontmatter, pantryIds, and dish/spice artwork checks", () => {
  const pantryTs = fs.readFileSync(path.resolve("src/data/pantry.ts"), "utf8");
  const validPantryIds = new Set(
    Array.from(pantryTs.matchAll(/^\s*"([a-z0-9-]+)":\s*\{/gm)).map((m) => m[1])
  );
  assert.ok(validPantryIds.size >= 7, "PANTRY_CATALOG must define at least 7 pantry items");

  // Verify every spice/tool image exists on disk
  for (const id of validPantryIds) {
    const spiceImg = path.join(PUBLIC_DIR, "images", "spices", `${id}.svg`);
    assert.ok(fs.existsSync(spiceImg), `Missing spice illustration: ${spiceImg}`);
  }

  const recipeFiles = fs.readdirSync(RECIPES_DIR).filter((f) => f.endsWith(".md"));
  assert.ok(recipeFiles.length >= 40, `Expected at least 40 recipes, found ${recipeFiles.length}`);

  const sitemapCombined = fs
    .readdirSync(DIST_DIR)
    .filter((f) => /^sitemap.*\.xml$/i.test(f))
    .map((f) => fs.readFileSync(path.join(DIST_DIR, f), "utf8"))
    .join("\n");

  const requiredFields = [
    "title:",
    "subtitle:",
    "publishDate:",
    "category:",
    "prepTime:",
    "cookTime:",
    "totalTime:",
    "prepTimeISO:",
    "cookTimeISO:",
    "totalTimeISO:",
    "servings:",
    "chiliHeat:",
    "aromaticDepth:",
    "tier1Ingredients:",
    "tier2Ingredients:",
    "instructions:",
    "pantryIds:",
  ];

  for (const file of recipeFiles) {
    const slug = file.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(RECIPES_DIR, file), "utf8");

    for (const field of requiredFields) {
      assert.ok(raw.includes(field), `${file} is missing required frontmatter field "${field}"`);
    }

    // Check pantryIds validity (supports inline [] and multi-line YAML lists)
    const inlineMatch = raw.match(/^pantryIds:\s*\[([^\]]*)\]/m);
    const blockMatch = raw.match(/^pantryIds:\s*\n((?:\s+-\s+.+\n?)*)/m);
    assert.ok(inlineMatch || blockMatch, `${file} must define a pantryIds array`);
    const ids = inlineMatch
      ? inlineMatch[1].split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean)
      : blockMatch[1].split("\n").map((s) => s.replace(/^\s*-\s*/, "").trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    for (const id of ids) {
      assert.ok(validPantryIds.has(id), `${file} references unknown pantryId "${id}"`);
    }

    // Check recipe artwork file exists
    const imgMatch = raw.match(/^image:\s*["']?([^"'\n]+)["']?/m);
    assert.ok(imgMatch, `${file} must specify an image path`);
    const imgRel = imgMatch[1].trim();
    assert.ok(
      fs.existsSync(path.join(PUBLIC_DIR, imgRel)),
      `${file} references missing image file: public${imgRel}`
    );

    // Check built recipe page and sitemap entry
    const builtRecipe = resolveRouteToFile(`/recipes/${slug}`);
    assert.ok(builtRecipe, `Built HTML missing for /recipes/${slug}`);
    assert.ok(
      sitemapCombined.includes(`/recipes/${slug}`),
      `Sitemap XML is missing /recipes/${slug}`
    );
  }
});

test("3. Every recipe page emits valid Recipe JSON-LD structured data", () => {
  const recipeFiles = fs.readdirSync(RECIPES_DIR).filter((f) => f.endsWith(".md"));

  for (const file of recipeFiles) {
    const slug = file.replace(/\.md$/, "");
    const builtFile = resolveRouteToFile(`/recipes/${slug}`);
    const html = fs.readFileSync(builtFile, "utf8");

    const jsonLdBlocks = Array.from(
      html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
    );
    assert.ok(jsonLdBlocks.length > 0, `/recipes/${slug} is missing JSON-LD script`);

    let recipeSchema = null;
    for (const match of jsonLdBlocks) {
      const parsed = JSON.parse(match[1]);
      if (parsed && parsed["@type"] === "Recipe") {
        recipeSchema = parsed;
        break;
      }
    }

    assert.ok(recipeSchema, `/recipes/${slug} JSON-LD must include @type: "Recipe"`);
    assert.ok(typeof recipeSchema.name === "string" && recipeSchema.name.length > 2);
    assert.ok(Array.isArray(recipeSchema.image) && recipeSchema.image.length > 0);
    assert.ok(Array.isArray(recipeSchema.recipeIngredient) && recipeSchema.recipeIngredient.length > 0);
    assert.ok(Array.isArray(recipeSchema.recipeInstructions) && recipeSchema.recipeInstructions.length > 0);
    assert.match(String(recipeSchema.totalTime || ""), /^PT/, `/recipes/${slug} totalTime must be ISO-8601`);
  }
});

test("4. Zero broken internal links or missing local images across all HTML pages", () => {
  const htmlFiles = walkHtmlFiles(DIST_DIR);
  const expectedMinPages = fs.readdirSync(RECIPES_DIR).filter((f) => f.endsWith(".md")).length + 5;
  assert.ok(htmlFiles.length >= expectedMinPages, `Expected at least ${expectedMinPages} HTML pages, found ${htmlFiles.length}`);

  const ignoredPaths = new Set(["/api/geo", "/api/subscribe", "/sitemap.xml"]);

  for (const htmlFile of htmlFiles) {
    const relPage = path.relative(DIST_DIR, htmlFile);
    const html = fs.readFileSync(htmlFile, "utf8");

    // Audit internal <a href="/...">
    const hrefs = Array.from(html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/gi)).map((m) => m[1]);
    for (const href of hrefs) {
      const cleanPath = href.split("#")[0].split("?")[0];
      if (!cleanPath || ignoredPaths.has(cleanPath)) continue;
      const target = resolveRouteToFile(cleanPath);
      assert.ok(target, `Broken internal link "${href}" found in ${relPage}`);
    }

    // Audit local <img src="/...">
    const srcs = Array.from(html.matchAll(/<img\b[^>]*\bsrc="(\/[^"]*)"/gi)).map((m) => m[1]);
    for (const src of srcs) {
      const cleanSrc = src.split("?")[0];
      const target = resolveRouteToFile(cleanSrc);
      assert.ok(target, `Broken local image "${src}" found in ${relPage}`);
    }
  }
});

test("5. Interactive kitchen features, Recipe Box favorites & mobile UX are wired up", () => {
  const homeHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");

  // Homepage interactive controls & mobile-safe 16px inputs
  assert.ok(homeHtml.includes('id="recipe-search"'), "Homepage missing search input");
  assert.ok(homeHtml.includes("text-base sm:text-sm"), "Inputs must use text-base on mobile to prevent iOS zoom");
  assert.ok(homeHtml.includes('id="saved-only-btn"'), "Homepage missing My Recipe Box favorites filter button");
  assert.ok(homeHtml.includes("data-fav-btn="), "Homepage recipe cards missing heart favorite toggles");
  assert.ok(homeHtml.includes("data-diet-chip="), "Homepage missing dietary quick filter pills");
  assert.ok(homeHtml.includes("data-pantry-chip="), "Homepage missing visual pantry matcher chips");
  assert.ok(homeHtml.includes('id="surprise-me-btn"'), "Homepage missing Surprise Me button");

  // Recipe page interactive controls (sample first recipe)
  const sampleSlug = fs.readdirSync(RECIPES_DIR).find((f) => f.endsWith(".md")).replace(/\.md$/, "");
  const recipeHtml = fs.readFileSync(resolveRouteToFile(`/recipes/${sampleSlug}`), "utf8");

  assert.ok(recipeHtml.includes('data-heat-btn="mild"'), "Recipe page missing Mild heat toggle");
  assert.ok(recipeHtml.includes('data-heat-btn="standard"'), "Recipe page missing Standard heat toggle");
  assert.ok(recipeHtml.includes('data-heat-btn="fiery"'), "Recipe page missing Fiery heat toggle");
  assert.ok(recipeHtml.includes('id="save-recipe-btn"'), "Recipe page missing Save to Recipe Box button");
  assert.ok(recipeHtml.includes('id="share-card-btn"'), "Recipe page missing Share Dish Card generator button");
  assert.ok(recipeHtml.includes('id="dish-card-modal"'), "Recipe page missing Pinterest/Instagram dish card modal");
  assert.ok(recipeHtml.includes("data-scale-btn="), "Recipe page missing serving scale buttons");
  assert.ok(recipeHtml.includes("data-prep-checkbox"), "Recipe page missing ingredient prep checkboxes");
  assert.ok(recipeHtml.includes("data-step-card"), "Recipe page missing interactive cooking step cards");
  assert.ok(recipeHtml.includes('id="wake-lock-btn"'), "Recipe page missing Keep Screen Awake button");
  assert.ok(recipeHtml.includes('id="large-text-btn"'), "Recipe page missing Kitchen Large Text toggle");
});

test("6. Monetization disclosures, geo-routing & regional exports are valid", () => {
  const regionalTs = fs.readFileSync(path.resolve("src/data/regional-pantry.ts"), "utf8");
  assert.ok(regionalTs.includes("export const REGIONS"), "regional-pantry.ts must export REGIONS");
  assert.ok(regionalTs.includes("export const REGIONAL_AMAZON"), "regional-pantry.ts must export REGIONAL_AMAZON");
  for (const code of ["US", "UK", "NL", "DE", "CA", "IN"]) {
    assert.ok(regionalTs.includes(`${code}:`), `REGIONAL_AMAZON missing country config for ${code}`);
  }

  const sampleSlug = fs.readdirSync(RECIPES_DIR).find((f) => f.endsWith(".md")).replace(/\.md$/, "");
  const recipeHtml = fs.readFileSync(resolveRouteToFile(`/recipes/${sampleSlug}`), "utf8");

  assert.match(recipeHtml, /Disclosure:.*affiliate links/i, "Recipe page must include FTC affiliate disclosure");
  assert.ok(recipeHtml.includes('rel="nofollow sponsored noopener"'), "Affiliate links must include rel=\"nofollow sponsored noopener\"");
  assert.ok(recipeHtml.includes("data-affiliate-link"), "Affiliate links must include geo-routing hook");
  assert.ok(recipeHtml.includes("/api/geo"), "Recipe page must query /api/geo for localized Amazon store routing");
});
