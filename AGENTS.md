# Masala Mood — Repository & Recipe Agent Guide

## Project Overview
- **Site:** https://masalamood.com (Astro static site + Cloudflare Worker API for `/api/visits`, `/api/reviews`, and `/api/geo`).
- **Content Collection:** `src/content/recipes/*.md` (62+ recipes) validated by `src/content.config.ts`.

## Strict Recipe Frontmatter Schema
Every new recipe file `src/content/recipes/<slug>.md` MUST include a matching `public/images/recipes/<slug>.svg` and follow this exact YAML structure:

```yaml
---
title: "Recipe Title"
subtitle: "One-sentence appetizing summary"
publishDate: "2026-12-13"
category: "Weeknight 30-Minute Meals" # Must match existing categories in src/content.config.ts
prepTime: "10 mins"
cookTime: "20 mins"
totalTime: "30 mins" # Must equal prepTime + cookTime
prepTimeISO: "PT10M"
cookTimeISO: "PT20M"
totalTimeISO: "PT30M"
servings: 4
chiliHeat: 2 # Numeric 1-5 scale matching src/content.config.ts
aromaticDepth: 3 # Numeric 1-5 scale matching src/content.config.ts
dietary:
  - "Vegetarian"
  - "Gluten-Free"
tier1Ingredients:
  - "1 cup core ingredient"
tier2Ingredients:
  - amount: "1 tsp"
    item: "Optional aromatic spice"
    role: "Why it elevates the dish"
    substitute: "Accessible pantry swap"
instructions:
  - stepTitle: "Action-Oriented Step Heading"
    text: "Clear beginner-friendly instruction with exact times in minutes."
image: "/images/recipes/<slug>.svg"
imageAlt: "Illustrated bowl and ingredients for Recipe Title"
pantryIds:
  - "cumin-seeds" # Must exist in src/data/pantry.ts
---
```

## Verification Gate
Always run `npm test && npm run build` before committing changes.
