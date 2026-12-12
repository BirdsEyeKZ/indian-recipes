# Repository Guidelines: Approachable Indian Cooking

## Project Stack
- **Framework:** Astro 5 static output (`dist/`) deployed on Cloudflare Workers / Pages.
- **Content Collection:** `src/content/recipes/*.md` validated by `src/content.config.ts`.
- **Audience:** Non-Indian home cooks using standard supermarkets. Every recipe must separate `chiliHeat` (`Mild`, `Mild-Medium`, `Medium`, `Fiery`) from `aromaticDepth` (`Light & Fresh`, `Rich & Warm`, `Deep & Complex`), split ingredients into `tier1Ingredients` (supermarket) and `tier2Ingredients` (optional upgrades with substitutions), and include `sensoryCue` notes.

## Non-Negotiable Rules
1. **Valid `pantryIds` Only:** Only use IDs defined in `src/data/pantry.ts` (`garam-masala`, `cumin-seeds`, `kasuri-methi`, `kashmiri-chili`, `turmeric-powder`, `basmati-rice`, `skillet-12`).
2. **Valid Local Images:** Any `image` path starting with `/` must correspond to an existing file in `public/`.
3. **Run Tests Before Finishing:** Always run `npm test` (which builds Astro and runs `node --test tests/site.test.mjs`) and fix any failures before finalizing a task.
