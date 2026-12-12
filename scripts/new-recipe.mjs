import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: npm run new:recipe -- <recipe-slug>");
  process.exit(1);
}

const target = path.resolve("src/content/recipes", `${slug}.md`);
if (fs.existsSync(target)) {
  console.error(`File already exists: ${target}`);
  process.exit(1);
}

const title = slug
  .split("-")
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  .join(" ");

const today = new Date().toISOString().slice(0, 10);

const template = `---
title: ${JSON.stringify(title)}
subtitle: "A clear, beginner-friendly description tailored for non-Indian kitchens."
publishDate: "${today}"
category: "Starter Classics"
prepTime: "10 mins"
cookTime: "20 mins"
totalTime: "30 mins"
prepTimeISO: "PT10M"
cookTimeISO: "PT20M"
totalTimeISO: "PT30M"
servings: 4
chiliHeat: "Mild-Medium"
aromaticDepth: "Rich & Warm"
dietary: ["Vegetarian", "Gluten-Free"]
tier1Ingredients:
  - "2 tbsp neutral cooking oil"
  - "1 medium yellow onion, finely diced"
  - "3 cloves garlic, grated"
  - "1 tbsp fresh ginger, grated"
  - "1 tsp ground cumin"
  - "1 tsp ground coriander"
  - "1 tsp garam masala"
  - "1 tsp kosher salt"
tier2Ingredients:
  - item: "1 tsp whole cumin seeds"
    role: "Toasted in hot oil at the start for nutty crunch."
    substitute: "Omit; ground cumin is already included in Tier 1."
instructions:
  - stepTitle: "Brown the Onions"
    text: "Cook diced onion in 2 tbsp oil over medium-high heat for 8 minutes until golden."
    sensoryCue: "Wait for golden edges so the base tastes savory rather than sweet."
  - stepTitle: "Bloom Spices & Finish"
    text: "Add garlic, ginger, and spices for 1 minute, finish cooking main ingredients, and stir in garam masala off heat."
pantryIds:
  - "garam-masala"
  - "skillet-12"
---

Introduce why this dish is approachable for first-time cooks and how the spices work together.

### Complete the Plate
Suggest pairing with steamed basmati rice, warm garlic naan, or cucumber raita.
`;

fs.writeFileSync(target, template, "utf8");
console.log(`Created ${target}`);
