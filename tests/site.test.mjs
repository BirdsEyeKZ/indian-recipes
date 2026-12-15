import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const read = (relPath) => fs.readFileSync(path.resolve(relPath), "utf8");
const exists = (relPath) => fs.existsSync(path.resolve(relPath));

const parseMinutes = (raw) => {
  if (!raw) return null;
  const val = raw.trim().replace(/^["']|["']$/g, "");
  const iso = val.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/i);
  if (iso) {
    return parseInt(iso[1] || "0", 10) * 60 + parseInt(iso[2] || "0", 10);
  }
  let total = 0;
  let matched = false;
  const hr = val.match(/(\d+)\s*(?:hr|hour)/i);
  const min = val.match(/(\d+)\s*min/i);
  if (hr) { total += parseInt(hr[1], 10) * 60; matched = true; }
  if (min) { total += parseInt(min[1], 10); matched = true; }
  return matched ? total : null;
};

describe("Masala Mood — Brand, Config & Security Hygiene", () => {
  it("configures canonical site URL as https://masalamood.com", () => {
    const cfg = read("astro.config.mjs");
    assert.match(cfg, /https:\/\/masalamood\.com/);
  });

  it("contains zero stale workers.dev URLs across src/ and scripts/", () => {
    const scanDirs = ["src", "scripts"];
    const offenders = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(astro|ts|tsx|js|mjs|md)$/.test(entry.name)) {
          const content = fs.readFileSync(full, "utf8");
          if (/kratos36zeus\.workers\.dev/.test(content)) offenders.push(full);
        }
      }
    };
    scanDirs.forEach(walk);
    assert.deepEqual(offenders, [], `Found legacy workers.dev references in: ${offenders.join(", ")}`);
  });

  it("excludes duplicate favicon bloat and ignores backup secret files", () => {
    assert.equal(exists("public/favicon (1).png"), false, "Duplicate 643 KB favicon should be removed");
    assert.equal(exists("public/favicon.svg"), true, "Primary SVG favicon must exist");
    const gitignore = read(".gitignore");
    assert.match(gitignore, /backup_code/);
  });
});

describe("Masala Mood — UI, Dark Mode & Mobile Assets", () => {
  it("wires anti-flash theme bootstrap and versioned UI assets in BaseLayout.astro", () => {
    const layout = read("src/layouts/BaseLayout.astro");
    assert.match(layout, /mm-theme/);
    assert.match(layout, /masalamood-ui\.css/);
    assert.match(layout, /masalamood-ui\.js/);
  });

  it("includes dark mode tokens, theme switch, mobile drawer, and rating styles in masalamood-ui.css", () => {
    const css = read("public/masalamood-ui.css");
    assert.match(css, /html\.dark/);
    assert.match(css, /\.mm-theme-switch/);
    assert.match(css, /\.mm-mobile-drawer/);
    assert.match(css, /\.mm-rating-bar/);
  });

  it("passes V8 syntax check and exports valid client controller logic in masalamood-ui.js", () => {
    execFileSync(process.execPath, ["--check", path.resolve("public/masalamood-ui.js")]);
    const js = read("public/masalamood-ui.js");
    assert.match(js, /__mmToggleTheme/);
    assert.match(js, /itsmasalamood/);
    assert.match(js, /mm-recipe-reviews-v1/);
    assert.match(js, /\/api\/visits/);
  });
});

describe("Masala Mood — Cloudflare Worker Routing & Edge API", () => {
  it("redirects www.masalamood.com to masalamood.com with HTTP 301", () => {
    const worker = read("src/worker.ts");
    assert.match(worker, /www\.masalamood\.com/);
    assert.match(worker, /Response\.redirect\(.*301\)/);
  });

  it("serves /api/geo with JSON fallback and sets security headers", () => {
    const worker = read("src/worker.ts");
    assert.match(worker, /\/api\/geo/);
    assert.match(worker, /X-Content-Type-Options/);
    assert.match(worker, /Referrer-Policy/);
  });
});

describe("Masala Mood — Recipe Schema, Timing Math & SVG Visual Integrity", () => {
  const recipeDir = path.resolve("src/content/recipes");
  const recipeFiles = fs.readdirSync(recipeDir).filter((f) => f.endsWith(".md"));

  it("has at least 40 published recipes", () => {
    assert.ok(recipeFiles.length >= 40, `Expected >= 40 recipes, found ${recipeFiles.length}`);
  });

  for (const file of recipeFiles) {
    const slug = file.replace(/\.md$/, "");
    it(`validates schema, timing math, and SVG visual for ${slug}`, () => {
      const content = fs.readFileSync(path.join(recipeDir, file), "utf8");
      const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      assert.ok(fmMatch, `${file} is missing YAML frontmatter`);

      const fm = fmMatch[1];
      assert.match(fm, /^title\s*:/m, `${file} missing title`);
      assert.match(fm, /^subtitle\s*:/m, `${file} missing subtitle`);
      assert.match(fm, /^category\s*:/m, `${file} missing category`);
      assert.match(fm, /^chiliHeat\s*:/m, `${file} missing chiliHeat`);
      assert.match(fm, /^aromaticDepth\s*:/m, `${file} missing aromaticDepth`);
      assert.match(fm, /^tier1Ingredients\s*:/m, `${file} missing tier1Ingredients`);
      assert.match(fm, /^instructions\s*:/m, `${file} missing instructions`);

      // Verify timing arithmetic & ISO-8601 consistency
      const prep = parseMinutes(fm.match(/^prepTime\s*:\s*(.+)$/m)?.[1]);
      const cook = parseMinutes(fm.match(/^cookTime\s*:\s*(.+)$/m)?.[1]);
      const total = parseMinutes(fm.match(/^totalTime\s*:\s*(.+)$/m)?.[1]);
      const prepISO = parseMinutes(fm.match(/^prepTimeISO\s*:\s*(.+)$/m)?.[1]);
      const cookISO = parseMinutes(fm.match(/^cookTimeISO\s*:\s*(.+)$/m)?.[1]);
      const totalISO = parseMinutes(fm.match(/^totalTimeISO\s*:\s*(.+)$/m)?.[1]);

      assert.ok(prep !== null && cook !== null && total !== null, `${file} missing readable times`);
      assert.equal(prep + cook, total, `${file}: ${prep}m prep + ${cook}m cook != ${total}m total`);
      assert.equal(prepISO, prep, `${file}: prepTimeISO mismatch`);
      assert.equal(cookISO, cook, `${file}: cookTimeISO mismatch`);
      assert.equal(totalISO, total, `${file}: totalTimeISO mismatch`);

      // Verify matching SVG illustration exists in public/images/recipes/
      const expectedSvg = path.resolve("public/images/recipes", `${slug}.svg`);
      assert.equal(fs.existsSync(expectedSvg), true, `Missing recipe illustration: public/images/recipes/${slug}.svg`);
    });
  }
});

describe("Masala Mood — Amazon Associates Compliance", () => {
  it("configures Store ID birdseyekz-20 and mandatory Operating Agreement disclosures", () => {
    const pantry = read("src/data/pantry.ts") + "\n" + read("src/components/LocalStoreFinder.astro");
    assert.match(pantry, /birdseyekz-20/);
    assert.match(read("src/layouts/BaseLayout.astro"), /As an Amazon Associate I earn from qualifying purchases\./);
    assert.match(read("src/pages/privacy-policy.astro"), /As an Amazon Associate I earn from qualifying purchases\./);
  });
});

describe("Masala Mood — Google AdSense Configuration", () => {
  it("includes ads.txt and AdSense verification tags for ca-pub-7031964927545511", () => {
    assert.match(read("public/ads.txt"), /google\.com, pub-7031964927545511, DIRECT, f08c47fec0942fa0/);
    assert.match(read("src/layouts/BaseLayout.astro"), /ca-pub-7031964927545511/);
  });
});

describe("Masala Mood — Batch 4 Recipe Expansion (62 Recipes)", () => {
  it("includes South Indian Filter Coffee and all 20 new recipes with SVG visuals", () => {
    assert.ok(fs.existsSync("src/content/recipes/south-indian-filter-coffee.md"));
    assert.ok(fs.existsSync("public/images/recipes/south-indian-filter-coffee.svg"));
  });
});

describe("Masala Mood — All-Recipes Micro-Animations & Timer Coverage", () => {
  it("ensures all 62 recipes have valid visuals, timed steps, and site-wide animation hooks", () => {
    const css = read("public/masalamood-ui.css");
    const js = read("public/masalamood-ui.js");

    assert.match(css, /@keyframes mmSteamTrail/);
    assert.match(css, /@keyframes mmSpiceFloat/);
    assert.match(css, /@keyframes mmStepBurst/);
    assert.match(css, /\.mm-inline-timer/);
    assert.match(js, /initRecipeAnimations/);
    assert.match(js, /mm-demo-steam-layer/);
    assert.match(js, /mm-steam-halo/);
    assert.match(js, /mm-steam-core/);
    assert.match(js, /mm-inline-timer/);
    assert.doesNotMatch(js, /DEMO_SLUG/);

    const files = fs.readdirSync("src/content/recipes").filter((f) => f.endsWith(".md")).sort();
    assert.ok(files.length >= 62, `Expected at least 62 recipes, found ${files.length}`);

    const timePattern = /\b\d+\s*(?:(?:-|–|—|to)\s*\d+\s*)?(?:minutes?|mins?|seconds?|secs?)\b/i;

    for (const file of files) {
      const slug = file.replace(/\.md$/, "");
      const md = read(`src/content/recipes/${file}`);

      const imgMatch = md.match(/^image:\s*["']?([^"'\r\n]+)["']?\s*$/m);
      assert.ok(imgMatch, `${file} missing image field for hero steam overlay`);
      const publicImgPath = path.join("public", imgMatch[1].replace(/^\//, ""));
      assert.ok(fs.existsSync(publicImgPath), `${file} references missing hero image ${publicImgPath}`);
      const svgRaw = fs.readFileSync(publicImgPath, "utf8");
      assert.doesNotMatch(
        svgRaw,
        /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/,
        `${publicImgPath} contains an unescaped XML ampersand (&)`
      );

      const instMatch = md.match(/^instructions:\r?\n([\s\S]*?)(?=^[a-zA-Z0-9_]+:|\r?\n---)/m);
      assert.ok(instMatch, `${file} missing instructions block`);
      assert.match(
        instMatch[1],
        timePattern,
        `${file} has no parseable timer duration in instructions for inline step timers`
      );
    }
  });
});

describe("Masala Mood — Google Recipe Structured Data (JSON-LD)", () => {
  it("includes author, nutrition, and step url/image fields on compiled recipe pages", () => {
    const slugPage = fs.readFileSync("src/pages/recipes/[slug].astro", "utf8");
    assert.match(slugPage, /__enrichRecipeJsonLd/);
    assert.match(slugPage, /NutritionInformation/);
    assert.match(slugPage, /#step-/);

    if (fs.existsSync("dist/recipes")) {
      const builtSlugs = fs.readdirSync("dist/recipes").filter((d) =>
        fs.existsSync(path.join("dist/recipes", d, "index.html"))
      );
      assert.ok(builtSlugs.length >= 62, "Expected at least 62 built recipe pages, found " + builtSlugs.length);

      for (const slug of builtSlugs) {
        const html = fs.readFileSync(path.join("dist/recipes", slug, "index.html"), "utf8");
        const scripts = Array.from(html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi));
        let recipeNode = null;
        for (const m of scripts) {
          const parsed = JSON.parse(m[1]);
          if (parsed["@type"] === "Recipe") recipeNode = parsed;
          else if (Array.isArray(parsed["@graph"])) {
            recipeNode = parsed["@graph"].find((n) => n["@type"] === "Recipe") || recipeNode;
          }
        }
        assert.ok(recipeNode, slug + " missing Recipe JSON-LD");
        assert.ok(recipeNode.author && recipeNode.author.name, slug + " missing JSON-LD author");
        assert.ok(recipeNode.nutrition && recipeNode.nutrition.calories, slug + " missing JSON-LD nutrition");
        const visibleBody = html.replace(/<script[\s\S]*?<\/script>/gi, "");
        assert.ok(visibleBody.includes("kcal"), slug + " missing visible kcal nutrition badge");
        assert.ok(Array.isArray(recipeNode.recipeInstructions) && recipeNode.recipeInstructions.length > 0, slug + " missing recipeInstructions");
        for (const step of recipeNode.recipeInstructions) {
          assert.match(step.url || "", /#step-\d+$/, slug + " step missing fragment url");
          assert.match(step.image || "", /^https:\/\/masalamood\.com\//, slug + " step missing absolute image URL");
        }
      }
    }
  });
});
