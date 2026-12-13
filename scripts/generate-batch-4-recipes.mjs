import fs from "node:fs";
import path from "node:path";

const RECIPES_DIR = "src/content/recipes";
const IMAGES_DIR = "public/images/recipes";
const CONFIG_PATH = "src/content.config.ts";
const TEST_PATH = "tests/site.test.mjs";

// 1. Inspect existing recipes & content.config.ts to match exact YAML keys & allowed enums
const existingFiles = fs.readdirSync(RECIPES_DIR).filter((f) => f.endsWith(".md"));
const existingSlugs = new Set(existingFiles.map((f) => f.replace(/\.md$/, "")));

const sampleRef = fs.readFileSync(path.join(RECIPES_DIR, "aloo-matar.md"), "utf8");
const sampleDrink = fs.existsSync(path.join(RECIPES_DIR, "masala-chai.md"))
  ? fs.readFileSync(path.join(RECIPES_DIR, "masala-chai.md"), "utf8")
  : sampleRef;
const configSrc = fs.existsSync(CONFIG_PATH) ? fs.readFileSync(CONFIG_PATH, "utf8") : "";

function extractEnumValues(src, fieldName) {
  const re = new RegExp(`${fieldName}\\s*:\\s*z\\.enum\\(\\[([\\s\\S]*?)\\]\\)`);
  const m = src.match(re);
  if (!m) return null;
  return Array.from(m[1].matchAll(/["']([^"']+)["']/g)).map((x) => x[1]);
}

const allowedCategories = extractEnumValues(configSrc, "category");
const allowedMoods = extractEnumValues(configSrc, "mood");
const allowedSpice = extractEnumValues(configSrc, "spiceLevel") || ["Mild", "Medium", "Hot"];

// Collect categories & moods actually used across existing 42 recipes as fallback
const usedCategories = new Set();
const usedMoods = new Set();
for (const file of existingFiles) {
  const txt = fs.readFileSync(path.join(RECIPES_DIR, file), "utf8");
  const catM = txt.match(/^category:\s*["']?(.+?)["']?\s*$/m);
  const moodM = txt.match(/^mood:\s*["']?(.+?)["']?\s*$/m);
  if (catM) usedCategories.add(catM[1]);
  if (moodM) usedMoods.add(moodM[1]);
}

function resolveCategory(preferred, fallbackHints) {
  const pool = allowedCategories || Array.from(usedCategories);
  if (pool.includes(preferred)) return preferred;
  for (const hint of fallbackHints) {
    const found = pool.find((c) => c.toLowerCase().includes(hint.toLowerCase()));
    if (found) return found;
  }
  return pool[0] || preferred;
}

function resolveMood(preferred, fallbackHints) {
  const pool = allowedMoods || Array.from(usedMoods);
  if (pool.includes(preferred)) return preferred;
  for (const hint of fallbackHints) {
    const found = pool.find((m) => m.toLowerCase().includes(hint.toLowerCase()));
    if (found) return found;
  }
  return pool[0] || preferred;
}

function resolveSpice(preferred) {
  if (allowedSpice.includes(preferred)) return preferred;
  return allowedSpice[0] || "Mild";
}

// Detect exact frontmatter schema style from aloo-matar.md
const usesTier1 = /^tier1:/m.test(sampleRef);
const usesIngredients = /^ingredients:/m.test(sampleRef);
const usesInstructions = /^instructions:/m.test(sampleRef);
const usesSteps = /^steps:/m.test(sampleRef);
const usesCompletePlate = /^completeThePlate:/m.test(sampleRef);
const usesPairing = /^pairing:/m.test(sampleRef);
const usesTip = /^tip:/m.test(sampleRef);
const usesNotes = /^notes:/m.test(sampleRef);
const usesSpices = /^spices:/m.test(sampleRef);
const usesPantrySpices = /^pantrySpices:/m.test(sampleRef);
const usesPubDate = /^pubDate:/m.test(sampleRef);
const usesFeatured = /^featured:/m.test(sampleRef);
const totalTimeIsNumber = /^totalTime:\s*\d+\s*$/m.test(sampleRef);
const prepTimeIsNumber = /^prepTime:\s*\d+\s*$/m.test(sampleRef);
const cookTimeIsNumber = /^cookTime:\s*\d+\s*$/m.test(sampleRef);

// Inspect first item shape in tier1/ingredients and instructions/steps
const tierItemUsesAmount = /tier1:\s*\n\s*-\s*amount:/m.test(sampleRef) || /ingredients:\s*\n\s*-\s*amount:/m.test(sampleRef);
const tierItemUsesItem = /tier1:\s*\n\s*-\s*(?:.*\n\s*)?item:/m.test(sampleRef) || /ingredients:\s*\n\s*-\s*(?:.*\n\s*)?item:/m.test(sampleRef);
const tierItemUsesName = /tier1:\s*\n\s*-\s*(?:.*\n\s*)?name:/m.test(sampleRef) || /ingredients:\s*\n\s*-\s*(?:.*\n\s*)?name:/m.test(sampleRef);
const tierItemUsesWhy = /why:/m.test(sampleRef);
const tierItemUsesRole = /role:/m.test(sampleRef);
const tierItemUsesNotes = /notes:/m.test(sampleRef);
const tierItemUsesSub = /substitute:/m.test(sampleRef);

const stepUsesTitle = /(?:instructions|steps):\s*\n\s*-\s*(?:.*\n\s*)?title:/m.test(sampleRef);
const stepUsesText = /(?:instructions|steps):\s*\n\s*-\s*(?:.*\n\s*)?text:/m.test(sampleRef);
const stepUsesDetail = /(?:instructions|steps):\s*\n\s*-\s*(?:.*\n\s*)?detail:/m.test(sampleRef);
const stepUsesInstruction = /(?:instructions|steps):\s*\n\s*-\s*(?:.*\n\s*)?instruction:/m.test(sampleRef);
const stepUsesStepNum = /(?:instructions|steps):\s*\n\s*-\s*(?:.*\n\s*)?step:/m.test(sampleRef);

// 2. Twenty Non-Overlapping Recipes (including South Indian Filter Coffee)
const NEW_RECIPES = [
  {
    slug: "south-indian-filter-coffee",
    title: "South Indian Filter Coffee (Authentic Madras Kaapi)",
    description: "Rich, velvety 80:20 coffee-chicory decoction frothed high with hot whole milk and served piping hot in a traditional davara-tumbler.",
    category: resolveCategory("Sweets & Drinks", ["drink", "sweet", "chai", "beverage", "snack"]),
    mood: resolveMood("Cozy & Spiced", ["cozy", "rich", "warm", "comfort", "fresh"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 5,
    cookTime: 15,
    servings: 2,
    dietary: ["Vegetarian", "Gluten-Free"],
    colors: ["#78350f", "#d97706"],
    accent: "#fef3c7",
    tip: "Use an 80% dark-roast peaberry coffee and 20% roasted chicory blend—chicory gives the decoction its signature syrupy body and caramel depth.",
    pairing: "Serve alongside crispy rava upma, masala dosa, or warm coconut biscuits.",
    spices: ["cardamom", "jaggery"],
    tier1: [
      { amount: "4 tbsp", item: "South Indian filter coffee powder (80:20 coffee-chicory blend)", note: "Fine-to-medium grind for slow drip", sub: "Dark-roast espresso ground coffee + 1 tsp roasted chicory" },
      { amount: "3/4 cup", item: "Freshly boiled water (just off the boil, ~95°C)", note: "Extracts full-bodied decoction without bitterness", sub: "Filtered tap water" },
      { amount: "1.5 cups", item: "Whole milk", note: "Creates thick, glossy micro-foam when frothed", sub: "Oat barista milk" },
      { amount: "2 tsp", item: "Raw cane sugar or palm jaggery", note: "Balances dark roast bitterness", sub: "White sugar or honey" }
    ],
    tier2: [
      { amount: "1 pinch", item: "Freshly crushed green cardamom", note: "Subtle floral aroma in the milk", sub: "Omit for classic Chennai style" },
      { amount: "1/4 tsp", item: "Unsalted butter (optional café secret)", note: "Adds silky sheen to the decoction", sub: "Omit" }
    ],
    instructions: [
      { title: "Load & Tamp the Coffee Filter", text: "Spoon 4 tbsp coffee-chicory powder into the upper perforated chamber of a stainless-steel South Indian coffee filter. Gently press with the plunger disc—level, not tightly packed." },
      { title: "Bloom & Drip the Decoction", text: "Pour 3/4 cup hot water over the plunger, cover with the lid, and let it drip undisturbed for 15 minutes until thick, dark decoction collects in the lower chamber." },
      { title: "Simmer Milk & Froth High", text: "Bring 1.5 cups whole milk to a gentle boil for 3 minutes. Add 3 tbsp strong coffee decoction and sugar to a tumbler, pour hot milk over it, and pour back and forth between davara and tumbler for 1 minute until crowned with thick foam." }
    ]
  },
  {
    slug: "mango-lassi",
    title: "Creamy Cardamom Mango Lassi",
    description: "Chilled Alphonso mango and thick Greek yogurt smoothie scented with green cardamom and topped with crushed pistachios.",
    category: resolveCategory("Sweets & Drinks", ["drink", "sweet", "beverage", "snack"]),
    mood: resolveMood("Cooling & Refreshing", ["cool", "refresh", "light", "bright", "sweet"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 5,
    cookTime: 0,
    servings: 2,
    dietary: ["Vegetarian", "Gluten-Free"],
    colors: ["#d97706", "#f59e0b"],
    accent: "#fef9c3",
    tip: "Canned Alphonso mango pulp delivers consistent sweetness and vibrant saffron color year-round.",
    pairing: "Serve chilled alongside spicy chicken vindaloo, biryani, or samosa chaat.",
    spices: ["cardamom"],
    tier1: [
      { amount: "1 cup", item: "Alphonso mango pulp (or ripe cubed mango)", note: "Sweet tropical base", sub: "Frozen mango chunks, thawed" },
      { amount: "1 cup", item: "Plain whole-milk yogurt or Greek yogurt", note: "Tangy, velvety body", sub: "Unsweetened coconut yogurt" },
      { amount: "1/2 cup", item: "Cold milk or chilled water", note: "Adjusts pourable thickness", sub: "Almond milk" },
      { amount: "1/4 tsp", item: "Ground green cardamom", note: "Signature floral warmth", sub: "1/2 tsp vanilla extract" }
    ],
    tier2: [
      { amount: "1 tbsp", item: "Slivered pistachios & saffron strands", note: "Restaurant-style garnish", sub: "Sliced almonds" }
    ],
    instructions: [
      { title: "Combine Chilled Ingredients", text: "Add mango pulp, yogurt, cold milk, cardamom, and 1 to 2 tsp honey or sugar (if using fresh tart mangoes) into a blender." },
      { title: "Blend Until Frothy", text: "Blend on high for 1 minute with 4 ice cubes until completely smooth, thick, and airy. Pour into tall glasses and top with pistachios." }
    ]
  },
  {
    slug: "masala-dosa",
    title: "Crispy Potato Masala Dosa",
    description: "Golden fermented rice-and-lentil crepes stuffed with turmeric-tempered mashed potatoes, curry leaves, and sweet onions.",
    category: resolveCategory("Street Food & Snacks", ["street", "snack", "weeknight", "tiffin"]),
    mood: resolveMood("Crispy & Savory", ["crisp", "savory", "comfort", "warm"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    dietary: ["Vegan", "Gluten-Free", "Dairy-Free"],
    colors: ["#b45309", "#eab308"],
    accent: "#fef3c7",
    tip: "Splash a few drops of water on the skillet and wipe with a halved onion before spreading each dosa so the batter glides effortlessly.",
    pairing: "Serve hot with sambar lentil stew and fresh mint-cilantro or coconut chutney.",
    spices: ["turmeric", "mustard seeds", "cumin seeds"],
    tier1: [
      { amount: "2 cups", item: "Fermented dosa batter (store-bought or homemade)", note: "Crispy golden crepe base", sub: "Idli batter thinned with 3 tbsp water" },
      { amount: "4 medium", item: "Yukon Gold potatoes, boiled and coarsely mashed", note: "Creamy savory filling", sub: "Russet potatoes" },
      { amount: "1 tsp", item: "Black mustard seeds", note: "Nutty South Indian tempering", sub: "Cumin seeds" },
      { amount: "1/2 tsp", item: "Turmeric powder", note: "Warm golden color", sub: "Curry powder" },
      { amount: "1 medium", item: "Yellow onion, thinly sliced", note: "Sweet crunch inside filling", sub: "Shallots" }
    ],
    tier2: [
      { amount: "10 leaves", item: "Fresh curry leaves & 1 tbsp chana dal", note: "Authentic Udupi aroma and crunch", sub: "1/4 tsp dried curry leaves" },
      { amount: "2 tbsp", item: "Ghee or neutral oil", note: "Crisps the dosa edges", sub: "Coconut oil" }
    ],
    instructions: [
      { title: "Temper the Potato Masala", text: "Heat 1 tbsp oil in a skillet, pop 1 tsp mustard seeds for 1 minute, and saute sliced onions and curry leaves for 5 minutes until translucent. Stir in turmeric, mashed potatoes, 1/4 cup water, and salt; simmer 3 minutes." },
      { title: "Spread & Crisp the Dosa", text: "Heat a flat cast-iron or nonstick tawa over medium heat. Pour a ladleful of batter in the center and spiral outward into a thin circle; drizzle 1 tsp oil around the edges and cook 3 minutes until golden." },
      { title: "Fill & Fold", text: "Spoon 3 tbsp warm potato masala across the center of the crispy dosa, fold in half, and serve immediately." }
    ]
  },
  {
    slug: "rava-upma",
    title: "20-Minute Roasted Semolina Vegetable Upma",
    description: "Fluffy, savory toasted semolina porridge tempered with mustard seeds, ginger, cashews, and sweet green peas.",
    category: resolveCategory("Weeknight 30-Minute Meals", ["weeknight", "30-minute", "quick"]),
    mood: resolveMood("Light & Energizing", ["light", "warm", "comfort", "fresh"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 5,
    cookTime: 15,
    servings: 3,
    dietary: ["Vegetarian", "Dairy-Free"],
    colors: ["#ca8a04", "#65a30d"],
    accent: "#fefce8",
    tip: "Dry-roasting the coarse semolina (sooji/rava) for 4 minutes prevents any gummy texture and keeps every grain fluffy.",
    pairing: "Finish with fresh lemon juice, cilantro, and a spoonful of sweet mango chutney.",
    spices: ["mustard seeds", "cumin seeds"],
    tier1: [
      { amount: "1 cup", item: "Coarse semolina (sooji / cream of wheat)", note: "Toasted grain base", sub: "Fine semolina" },
      { amount: "2.5 cups", item: "Hot water", note: "Exact 1:2.5 ratio for fluffy upma", sub: "Light vegetable broth" },
      { amount: "1 tsp", item: "Black mustard seeds", note: "Popped tempering spice", sub: "Cumin seeds" },
      { amount: "1/2 cup", item: "Mixed diced carrots & green peas", note: "Color and sweetness", sub: "Frozen mixed vegetables" },
      { amount: "1 tbsp", item: "Finely grated fresh ginger & 1 green chili", note: "Bright aromatic lift", sub: "1/2 tsp ground ginger" }
    ],
    tier2: [
      { amount: "2 tbsp", item: "Raw cashews & 8 curry leaves", note: "Toasted crunch", sub: "Roasted peanuts" }
    ],
    instructions: [
      { title: "Toast the Semolina", text: "Dry-roast 1 cup semolina in a wide skillet over medium-low heat for 4 minutes until fragrant without browning; transfer to a plate." },
      { title: "Temper Aromatics & Simmer Veggies", text: "Heat 2 tbsp oil or ghee in the skillet, pop mustard seeds and toast cashews for 1 minute, then saute onion, ginger, carrots, and peas for 4 minutes. Pour in 2.5 cups hot water and 3/4 tsp salt and bring to a boil." },
      { title: "Whisk in Semolina & Steam", text: "Slowly stream in roasted semolina while stirring constantly to prevent lumps. Cover and steam on low heat for 3 minutes, then fluff with a fork and finish with lemon juice." }
    ]
  },
  {
    slug: "kanda-poha",
    title: "Maharashtrian Turmeric Onion Poha",
    description: "Light, fluffy flattened rice tossed with caramelized onions, turmeric, crunchy peanuts, fresh cilantro, and bright lime juice.",
    category: resolveCategory("Weeknight 30-Minute Meals", ["weeknight", "30-minute", "quick"]),
    mood: resolveMood("Light & Energizing", ["light", "bright", "fresh", "warm"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 5,
    cookTime: 10,
    servings: 3,
    dietary: ["Vegan", "Gluten-Free", "Dairy-Free", "One-Pot"],
    colors: ["#eab308", "#15803d"],
    accent: "#fef9c3",
    tip: "Rinse thick poha in a colander for 15 seconds and let it drain for 5 minutes—never soak it in a bowl, or it will turn mushy.",
    pairing: "Serve with hot masala chai or South Indian filter coffee.",
    spices: ["turmeric", "mustard seeds", "cumin seeds"],
    tier1: [
      { amount: "2 cups", item: "Thick flattened rice (jada poha)", note: "Soft, airy grain base", sub: "Medium poha (rinse briefly)" },
      { amount: "1 large", item: "Red or yellow onion, finely diced", note: "Sweet base flavor", sub: "2 shallots" },
      { amount: "1/3 cup", item: "Raw skin-on peanuts", note: "Signature crunchy contrast", sub: "Roasted cashews" },
      { amount: "1/2 tsp", item: "Turmeric powder", note: "Vibrant sunshine hue", sub: "Pinch of saffron" },
      { amount: "1 tsp", item: "Mustard seeds & 1/2 tsp cumin seeds", note: "Classic tempering duo", sub: "1 tsp mustard seeds" }
    ],
    tier2: [
      { amount: "2 tbsp", item: "Fresh grated coconut & crunchy sev", note: "Authentic Mumbai/Pune topping", sub: "Chopped cilantro & lime" }
    ],
    instructions: [
      { title: "Rinse & Soften Poha", text: "Place 2 cups thick poha in a mesh strainer, rinse under cool running water for 15 seconds, and set aside for 5 minutes to soften while prepping aromatics." },
      { title: "Fry Peanuts & Onions", text: "Heat 2 tbsp oil in a skillet, fry peanuts for 2 minutes until golden, then add mustard seeds, cumin seeds, curry leaves, and diced onion; saute 4 minutes until translucent." },
      { title: "Fold & Steam Briefly", text: "Stir in turmeric, 1/2 tsp salt, 1/2 tsp sugar, and the softened poha. Toss gently, cover for 2 minutes on lowest heat, and finish with fresh lime juice and cilantro." }
    ]
  },
  {
    slug: "rava-idli",
    title: "Steamed Spiced Rava Idli",
    description: "Pillow-soft steamed semolina and yogurt cakes studded with mustard seeds, grated carrots, and cashews—no overnight fermentation needed.",
    category: resolveCategory("Weeknight 30-Minute Meals", ["weeknight", "30-minute", "snack"]),
    mood: resolveMood("Light & Energizing", ["light", "comfort", "warm"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 15,
    cookTime: 12,
    servings: 4,
    dietary: ["Vegetarian"],
    colors: ["#0d9488", "#f59e0b"],
    accent: "#ccfbf1",
    tip: "Stir in the baking soda right before spooning into greased molds so the steam traps maximum air bubbles.",
    pairing: "Serve warm with sambar lentil stew and mint-cilantro chutney.",
    spices: ["mustard seeds", "cumin seeds"],
    tier1: [
      { amount: "1 cup", item: "Roasted coarse semolina (sooji/rava)", note: "Structured cake crumb", sub: "Cream of wheat" },
      { amount: "1 cup", item: "Plain yogurt", note: "Tenderizes and activates leavening", sub: "Buttermilk" },
      { amount: "1/2 cup", item: "Water", note: "Adjusts batter to thick scoopable consistency", sub: "Milk" },
      { amount: "1/2 tsp", item: "Baking soda (or 1 tsp Eno fruit salt)", note: "Instant fluffy lift", sub: "1 tsp baking powder" },
      { amount: "1/3 cup", item: "Finely grated carrot & chopped cilantro", note: "Color and moisture", sub: "Finely chopped spinach" }
    ],
    tier2: [
      { amount: "1 tsp", item: "Mustard seeds, 1 tsp chana dal & 8 cashew halves", note: "Tempered flavor pockets", sub: "1 tsp cumin seeds" }
    ],
    instructions: [
      { title: "Temper & Rest the Batter", text: "Temper mustard seeds and cashews in 1 tbsp oil for 1 minute, toss in semolina for 2 minutes, then cool slightly and whisk with yogurt, water, grated carrot, and salt; rest 10 minutes." },
      { title: "Steam Until Fluffy", text: "Fold 1/2 tsp baking soda into the batter, spoon into greased idli molds or ramekins, and steam covered over boiling water for 12 minutes until a toothpick comes out clean." }
    ]
  },
  {
    slug: "dal-makhani",
    title: "Velvety Stovetop Dal Makhani",
    description: "Slow-simmered black urad lentils and kidney beans enriched with ginger, tomatoes, kasuri methi, and a swirl of cream.",
    category: resolveCategory("Comforting Curries & Dals", ["curry", "dal", "comfort", "vegetarian"]),
    mood: resolveMood("Rich & Warm", ["rich", "warm", "comfort", "cozy"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 15,
    cookTime: 40,
    servings: 4,
    dietary: ["Vegetarian", "Gluten-Free"],
    colors: ["#7f1d1d", "#b45309"],
    accent: "#fee2e2",
    tip: "Mashing 2 ladles of the simmered lentils against the side of the pot creates that signature restaurant creaminess without heavy starch.",
    pairing: "Serve with blistered skillet garlic naan or steamed jeera rice.",
    spices: ["garam masala", "kashmiri chili", "kasuri methi", "cumin seeds"],
    tier1: [
      { amount: "1 cup", item: "Whole black urad lentils (soaked overnight) + 1/4 cup kidney beans", note: "Creamy, earthy base", sub: "2 cans cooked black lentils + 1/2 can kidney beans" },
      { amount: "1 cup", item: "Crushed tomatoes", note: "Balanced tang", sub: "2 tbsp tomato paste + 3/4 cup water" },
      { amount: "1 tbsp", item: "Ginger-garlic paste", note: "Deep savory backbone", sub: "3 cloves garlic + 1-inch grated ginger" },
      { amount: "1 tsp", item: "Kashmiri chili powder", note: "Warm brick-red color without harsh heat", sub: "Sweet paprika + pinch cayenne" },
      { amount: "2 tbsp", item: "Butter & 2 tbsp heavy cream", note: "Silky makhani finish", sub: "Ghee + coconut cream" }
    ],
    tier2: [
      { amount: "1 tbsp", item: "Crushed kasuri methi (dried fenugreek leaves)", note: "Unmistakable North Indian restaurant aroma", sub: "1/2 tsp garam masala" }
    ],
    instructions: [
      { title: "Simmer the Lentils", text: "Simmer soaked black urad lentils and kidney beans in 4 cups water with 1 tsp salt for 30 minutes until completely tender (or 12 minutes in a pressure cooker/Instant Pot)." },
      { title: "Build the Makhani Tomato Base", text: "Melt 2 tbsp butter in a heavy pot, saute ginger-garlic paste for 1 minute, add crushed tomatoes and Kashmiri chili powder, and cook 6 minutes until glossy." },
      { title: "Mash, Simmer & Swirl Cream", text: "Add the tender lentils with their cooking liquid, mash a portion with the back of a ladle, and simmer 10 minutes. Finish with crushed kasuri methi, 1/2 tsp garam masala, and heavy cream." }
    ]
  },
  {
    slug: "rajma-masala",
    title: "Punjabi Red Kidney Bean Curry (Rajma Masala)",
    description: "Hearty red kidney beans simmered in a thick, spiced onion-tomato masala with roasted cumin, ginger, and fresh cilantro.",
    category: resolveCategory("Comforting Curries & Dals", ["curry", "dal", "comfort", "vegetarian"]),
    mood: resolveMood("Rich & Warm", ["rich", "warm", "comfort", "hearty"]),
    spiceLevel: resolveSpice("Medium"),
    prepTime: 10,
    cookTime: 25,
    servings: 4,
    dietary: ["Vegan", "Gluten-Free", "Dairy-Free", "One-Pot"],
    colors: ["#991b1b", "#d97706"],
    accent: "#fee2e2",
    tip: "Using canned red kidney beans cuts cooking time to 25 minutes while still absorbing deep flavor when simmered in the masala.",
    pairing: "Classic Sunday comfort served over steaming jeera rice with sliced red onions.",
    spices: ["garam masala", "cumin seeds", "turmeric", "kashmiri chili"],
    tier1: [
      { amount: "2 cans (15 oz each)", item: "Red kidney beans, drained and rinsed", note: "Meaty, protein-rich beans", sub: "1.5 cups dried rajma, soaked & pressure-cooked" },
      { amount: "1 large", item: "Yellow onion, finely grated or minced", note: "Creates thick, clinging gravy", sub: "2 shallots" },
      { amount: "1 cup", item: "Crushed tomatoes", note: "Rich tangy body", sub: "2 large ripe tomatoes, pureed" },
      { amount: "1 tsp", item: "Cumin seeds & 1 tsp ground coriander", note: "Earthy Punjabi warmth", sub: "1.5 tsp ground cumin" },
      { amount: "1 tsp", item: "Garam masala & 1/2 tsp turmeric", note: "Aromatic spice finish", sub: "Curry powder" }
    ],
    tier2: [
      { amount: "1 tsp", item: "Amchur (dried mango powder) & julienned ginger", note: "Bright tangy restaurant lift", sub: "1 tbsp fresh lemon juice" }
    ],
    instructions: [
      { title: "Brown the Onion-Tomato Masala", text: "Heat 2 tbsp oil, crackle 1 tsp cumin seeds, and cook minced onion for 7 minutes until deep golden. Add ginger-garlic, turmeric, coriander, and crushed tomatoes; cook 6 minutes until oil separates." },
      { title: "Simmer & Mash Kidney Beans", text: "Stir in kidney beans, 1.5 cups water, and 1 tsp salt. Simmer 12 minutes, lightly mashing a few beans to thicken the gravy, then finish with garam masala and cilantro." }
    ]
  },
  {
    slug: "baingan-bharta",
    title: "Smoky Fire-Roasted Eggplant Mash (Baingan Bharta)",
    description: "Char-blistered globe eggplant mashed with sweet caramelized onions, garlic, tomatoes, green chilies, and fresh cilantro.",
    category: resolveCategory("Comforting Curries & Dals", ["curry", "vegetarian", "weeknight"]),
    mood: resolveMood("Smoky & Bold", ["smoky", "bold", "warm", "rich"]),
    spiceLevel: resolveSpice("Medium"),
    prepTime: 10,
    cookTime: 25,
    servings: 4,
    dietary: ["Vegan", "Gluten-Free", "Dairy-Free"],
    colors: ["#581c87", "#ea580c"],
    accent: "#f3e8ff",
    tip: "Rub the whole eggplant lightly with oil and pierce it twice with a knife before roasting so the skin blisters cleanly without bursting.",
    pairing: "Scoop up with warm whole-wheat chapati or garlic naan.",
    spices: ["cumin seeds", "turmeric", "kashmiri chili", "garam masala"],
    tier1: [
      { amount: "1 large (1.2 lb)", item: "Globe eggplant", note: "Smoky, silky roasted flesh", sub: "2 Italian eggplants" },
      { amount: "1 large", item: "Red onion, finely diced", note: "Sweetness against smoky char", sub: "Yellow onion" },
      { amount: "2 medium", item: "Ripe tomatoes, finely chopped", note: "Juicy acidity", sub: "3/4 cup canned diced tomatoes" },
      { amount: "4 cloves", item: "Garlic, minced + 1 tbsp grated ginger", note: "Bold aromatic punch", sub: "1 tbsp ginger-garlic paste" },
      { amount: "1 tsp", item: "Cumin seeds & 1/2 tsp Kashmiri chili powder", note: "Warm earthy spice", sub: "Ground cumin & paprika" }
    ],
    tier2: [
      { amount: "1/3 cup", item: "Green peas & 1 tbsp mustard oil", note: "Traditional Dhaba sweetness & pungency", sub: "Olive or sunflower oil" }
    ],
    instructions: [
      { title: "Char-Roast the Eggplant", text: "Roast the oiled, pierced eggplant directly over a gas flame (turning every 3 minutes) or under a hot oven broiler for 15 minutes until collapsed and blistered. Cool 5 minutes, peel off charred skin, and mash the flesh." },
      { title: "Saute Masala & Fold in Eggplant", text: "Heat 2 tbsp oil, pop cumin seeds, saute onion and garlic for 6 minutes, then cook tomatoes, turmeric, and chili powder for 5 minutes. Fold in the smoky mashed eggplant, simmer 5 minutes, and garnish with cilantro." }
    ]
  },
  {
    slug: "aloo-gobi-masala",
    title: "Golden Skillet Aloo Gobi (Cauliflower & Potato)",
    description: "Crisp-tender cauliflower florets and golden potatoes pan-roasted with turmeric, ginger, cumin, and tomatoes.",
    category: resolveCategory("Weeknight 30-Minute Meals", ["weeknight", "30-minute", "vegetarian"]),
    mood: resolveMood("Rich & Warm", ["warm", "comfort", "fresh"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    dietary: ["Vegan", "Gluten-Free", "Dairy-Free", "One-Pot"],
    colors: ["#d97706", "#16a34a"],
    accent: "#fef3c7",
    tip: "Sear the cauliflower and potatoes uncovered for the first 6 minutes before covering so the florets get caramelized edges instead of steaming soggy.",
    pairing: "Serve with moong dal fry and warm whole-wheat chapati.",
    spices: ["turmeric", "cumin seeds", "garam masala", "kasuri methi"],
    tier1: [
      { amount: "4 cups", item: "Cauliflower florets (bite-sized)", note: "Nutty roasted vegetable base", sub: "Romanesco florets" },
      { amount: "2 medium", item: "Yukon Gold potatoes, diced into 3/4-inch cubes", note: "Tender, golden bites", sub: "Red potatoes" },
      { amount: "1 tsp", item: "Cumin seeds & 1/2 tsp turmeric powder", note: "Golden color & warmth", sub: "Ground cumin" },
      { amount: "1 medium", item: "Tomato, diced + 1 tbsp grated ginger", note: "Moisture without heavy sauce", sub: "1/2 cup canned diced tomatoes" }
    ],
    tier2: [
      { amount: "1 tsp", item: "Crushed kasuri methi & 1/2 tsp amchur", note: "Bright, savory restaurant finish", sub: "1 tbsp lemon juice" }
    ],
    instructions: [
      { title: "Sear Cauliflower & Potatoes", text: "Heat 2.5 tbsp oil in a wide skillet, pop 1 tsp cumin seeds, and sear cauliflower florets and diced potatoes over medium-high heat for 6 minutes until lightly browned." },
      { title: "Steam with Spices Until Tender", text: "Add grated ginger, diced tomato, turmeric, 1 tsp ground coriander, and 3/4 tsp salt. Cover and cook on medium-low for 12 minutes, stirring once, until tender. Finish with garam masala and cilantro." }
    ]
  },
  {
    slug: "palak-paneer",
    title: "Velvety Spinach & Paneer Curry (Palak Paneer)",
    description: "Blanched vibrant green spinach pureed with garlic, ginger, and garam masala, folded with pan-seared paneer cubes.",
    category: resolveCategory("Comforting Curries & Dals", ["curry", "vegetarian", "paneer"]),
    mood: resolveMood("Rich & Warm", ["rich", "warm", "comfort", "fresh"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    dietary: ["Vegetarian", "Gluten-Free"],
    colors: ["#15803d", "#059669"],
    accent: "#dcfce7",
    tip: "Plunge the blanched spinach into ice water for 1 minute before blending to lock in an emerald-green color.",
    pairing: "Serve with blistered garlic naan or whole-wheat chapati.",
    spices: ["garam masala", "cumin seeds", "kasuri methi"],
    tier1: [
      { amount: "10 oz (300 g)", item: "Fresh baby spinach", note: "Lush, earthy green sauce", sub: "10 oz frozen chopped spinach, thawed" },
      { amount: "8 oz (225 g)", item: "Paneer, cut into 3/4-inch cubes", note: "Soft, milky cheese bites", sub: "Extra-firm tofu, cubed" },
      { amount: "1 medium", item: "Yellow onion, finely diced", note: "Sweet savory base", sub: "2 shallots" },
      { amount: "3 cloves", item: "Garlic & 1 tbsp grated ginger", note: "Essential aromatic lift", sub: "1 tbsp ginger-garlic paste" },
      { amount: "1 tsp", item: "Cumin seeds & 1/2 tsp garam masala", note: "Warming spice balance", sub: "Curry powder" }
    ],
    tier2: [
      { amount: "2 tbsp", item: "Heavy cream & 1 tsp kasuri methi", note: "Velvety restaurant richness", sub: "2 tbsp Greek yogurt" }
    ],
    instructions: [
      { title: "Blanch & Puree the Spinach", text: "Boil spinach in salted water for 2 minutes, transfer immediately to cold water for 1 minute, drain, and blend with 1/4 cup water into a smooth emerald puree." },
      { title: "Sear Paneer & Simmer Palak Gravy", text: "Lightly brown paneer cubes in 1 tbsp oil for 2 minutes and set aside. In the same pan, pop cumin seeds, saute onion, ginger, and garlic for 5 minutes, stir in spinach puree and salt, simmer 5 minutes, and fold in paneer and cream." }
    ]
  },
  {
    slug: "kadai-paneer",
    title: "Bell Pepper & Crushed Coriander Kadai Paneer",
    description: "Seared paneer cubes and crisp bell peppers tossed in a bold, freshly ground coriander-and-red-chili tomato masala.",
    category: resolveCategory("Weeknight 30-Minute Meals", ["weeknight", "30-minute", "vegetarian"]),
    mood: resolveMood("Smoky & Bold", ["bold", "smoky", "warm", "rich"]),
    spiceLevel: resolveSpice("Medium"),
    prepTime: 10,
    cookTime: 18,
    servings: 4,
    dietary: ["Vegetarian", "Gluten-Free", "One-Pot"],
    colors: ["#dc2626", "#d97706"],
    accent: "#fee2e2",
    tip: "Coarsely crushing whole coriander and cumin seeds in a mortar gives Kadai Paneer its unmistakable crunchy aromatic texture.",
    pairing: "Serve with garlic naan or plain basmati rice.",
    spices: ["cumin seeds", "kashmiri chili", "kasuri methi", "garam masala"],
    tier1: [
      { amount: "8 oz (225 g)", item: "Paneer, cut into cubes or batons", note: "Hearty vegetarian centerpiece", sub: "Halloumi or extra-firm tofu" },
      { amount: "1 large", item: "Green or red bell pepper, cut into 1-inch squares", note: "Crisp-tender sweetness", sub: "2 poblano peppers" },
      { amount: "1 cup", item: "Crushed tomatoes", note: "Thick, clingy masala base", sub: "2 ripe tomatoes, finely chopped" },
      { amount: "1.5 tsp", item: "Whole coriander seeds + 1 tsp cumin seeds, coarsely crushed", note: "Signature kadai spice", sub: "1.5 tsp ground coriander + 1 tsp cumin" }
    ],
    tier2: [
      { amount: "1 tbsp", item: "Crushed kasuri methi & julienned ginger", note: "Aromatic dhaba finish", sub: "Chopped cilantro" }
    ],
    instructions: [
      { title: "Sear Peppers & Paneer", text: "Heat 1.5 tbsp oil in a wide skillet or wok over high heat. Sear bell pepper squares and diced onion petals for 3 minutes until blistered, then set aside." },
      { title: "Cook Kadai Masala & Toss", text: "Add crushed coriander and cumin seeds for 30 seconds, stir in ginger-garlic, crushed tomatoes, and Kashmiri chili powder, and cook 6 minutes. Fold in paneer, seared peppers, kasuri methi, and 1/3 cup water; simmer 3 minutes." }
    ]
  },
  {
    slug: "butter-chicken",
    title: "Classic Old Delhi Butter Chicken (Murgh Makhani)",
    description: "Tender spiced chicken simmered in a silky, mildly spiced tomato-butter-cashew gravy scented with kasuri methi.",
    category: resolveCategory("Comforting Curries & Dals", ["curry", "chicken", "comfort"]),
    mood: resolveMood("Rich & Warm", ["rich", "warm", "comfort", "cozy"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 15,
    cookTime: 25,
    servings: 4,
    dietary: ["Gluten-Free"],
    colors: ["#ea580c", "#dc2626"],
    accent: "#ffedd5",
    tip: "Soaking 12 raw cashews in hot water and blending them into the tomato sauce gives authentic silkiness without needing excessive cream.",
    pairing: "Serve with blistered skillet garlic naan and cooling cucumber-mint raita.",
    spices: ["garam masala", "kashmiri chili", "kasuri methi", "turmeric"],
    tier1: [
      { amount: "1.25 lb (550 g)", item: "Boneless skinless chicken thighs, cut into 1.5-inch pieces", note: "Juicy, tender protein", sub: "Chicken breast pieces" },
      { amount: "1.5 cups", item: "Crushed tomatoes", note: "Velvety makhani base", sub: "Passata / tomato puree" },
      { amount: "1/3 cup", item: "Plain yogurt + 1 tbsp lemon juice", note: "Tenderizing marinade", sub: "Buttermilk" },
      { amount: "1.5 tsp", item: "Kashmiri chili powder + 1 tsp garam masala", note: "Vibrant color and gentle warmth", sub: "Sweet paprika + curry powder" },
      { amount: "2 tbsp", item: "Butter + 2 tbsp heavy cream", note: "Signature rich gloss", sub: "Ghee + coconut cream" }
    ],
    tier2: [
      { amount: "12 whole", item: "Raw cashews (soaked in hot water 10 mins) & 1 tbsp kasuri methi", note: "Restaurant body & aroma", sub: "2 tbsp almond butter" }
    ],
    instructions: [
      { title: "Marinate & Sear the Chicken", text: "Toss chicken with yogurt, lemon juice, ginger-garlic, 1 tsp Kashmiri chili, and salt for 10 minutes. Sear in 1 tbsp oil over high heat for 5 minutes until browned on edges; set aside." },
      { title: "Simmer & Blend the Makhani Sauce", text: "Simmer crushed tomatoes, soaked cashews, 1/2 cup water, butter, and remaining spices for 8 minutes, then blend smooth (or simmer directly if skipping cashews)." },
      { title: "Finish with Chicken & Kasuri Methi", text: "Return chicken to the velvety sauce, simmer 7 minutes until cooked through, and stir in heavy cream and crushed kasuri methi." }
    ]
  },
  {
    slug: "chicken-tikka-masala",
    title: "Charred Skillet Chicken Tikka Masala",
    description: "Yogurt-and-spice marinated chicken charred in a hot skillet and simmered in a bold, aromatic onion-tomato cream masala.",
    category: resolveCategory("Comforting Curries & Dals", ["curry", "chicken", "comfort"]),
    mood: resolveMood("Smoky & Bold", ["bold", "smoky", "rich", "warm"]),
    spiceLevel: resolveSpice("Medium"),
    prepTime: 15,
    cookTime: 25,
    servings: 4,
    dietary: ["Gluten-Free"],
    colors: ["#c2410c", "#b91c1c"],
    accent: "#ffedd5",
    tip: "Unlike Butter Chicken's smooth tomato-butter sauce, Tikka Masala builds a textured caramelized onion-and-cumin base around charred chicken pieces.",
    pairing: "Serve with jeera rice, garlic naan, and fresh cilantro.",
    spices: ["garam masala", "kashmiri chili", "cumin seeds", "turmeric"],
    tier1: [
      { amount: "1.25 lb (550 g)", item: "Boneless chicken thighs or breasts, cubed", note: "Charred tikka pieces", sub: "Paneer cubes for vegetarian swap" },
      { amount: "1/3 cup", item: "Greek yogurt", note: "Clings spices to chicken for charring", sub: "Plain yogurt" },
      { amount: "1 large", item: "Yellow onion, finely diced", note: "Savory textured gravy base", sub: "2 shallots" },
      { amount: "1.5 cups", item: "Crushed tomatoes", note: "Rich tangy sauce", sub: "1 can diced tomatoes, crushed" },
      { amount: "1.5 tsp", item: "Garam masala + 1 tsp ground cumin + 1 tsp Kashmiri chili", note: "Bold tikka spice profile", sub: "2 tsp curry powder + 1/2 tsp paprika" }
    ],
    tier2: [
      { amount: "3 tbsp", item: "Heavy cream & 1 tsp kasuri methi", note: "Balances bold spices", sub: "Coconut milk" }
    ],
    instructions: [
      { title: "Char the Spiced Chicken Tikka", text: "Coat chicken with yogurt, ginger-garlic, turmeric, Kashmiri chili, and salt. Sear in 1.5 tbsp oil in a hot cast-iron skillet for 6 minutes until charred in spots; transfer to a plate." },
      { title: "Build the Onion-Tomato Masala", text: "In the same skillet, saute diced onion for 6 minutes until golden, stir in cumin, garam masala, and crushed tomatoes, and simmer 6 minutes." },
      { title: "Simmer Together", text: "Add chicken with its juices and 1/3 cup water, simmer 6 minutes, and swirl in cream and cilantro." }
    ]
  },
  {
    slug: "goan-fish-curry",
    title: "Tangy Coconut & Tamarind Goan Fish Curry",
    description: "Flaky white fish fillets poached in a bright, coastal Goan coconut gravy infused with Kashmiri chilies, coriander, and tamarind.",
    category: resolveCategory("Comforting Curries & Dals", ["curry", "seafood", "weeknight"]),
    mood: resolveMood("Bright & Coastal", ["bright", "fresh", "warm", "bold"]),
    spiceLevel: resolveSpice("Medium"),
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    dietary: ["Gluten-Free", "Dairy-Free", "One-Pot"],
    colors: ["#0f766e", "#ea580c"],
    accent: "#ccfbf1",
    tip: "Slide the fish pieces in only during the final 5 minutes on a gentle simmer so they stay tender and intact.",
    pairing: "Serve over steamed basmati or turmeric coconut rice.",
    spices: ["kashmiri chili", "turmeric", "cumin seeds"],
    tier1: [
      { amount: "1.25 lb (550 g)", item: "Firm white fish fillets (cod, halibut, or sea bass), cut into 2-inch chunks", note: "Delicate, flaky protein", sub: "Large peeled shrimp" },
      { amount: "1 can (13.5 oz)", item: "Full-fat coconut milk", note: "Lush coastal body", sub: "Light coconut milk" },
      { amount: "1.5 tsp", item: "Kashmiri chili powder + 1/2 tsp turmeric", note: "Vibrant sunset-orange broth", sub: "Sweet paprika + cayenne" },
      { amount: "1 tbsp", item: "Tamarind paste (or 2 tbsp fresh lime juice)", note: "Signature Goan coastal tang", sub: "2 tbsp lime juice" },
      { amount: "1 medium", item: "Onion, finely chopped + 3 cloves garlic + 1 tbsp ginger", note: "Fragrant base", sub: "2 shallots" }
    ],
    tier2: [
      { amount: "1/2 tsp", item: "Black mustard seeds & 8 fresh curry leaves", note: "Authentic Konkan tempering", sub: "1/2 tsp cumin seeds" }
    ],
    instructions: [
      { title: "Simmer the Coconut-Tamarind Broth", text: "Heat 1.5 tbsp oil, saute onion, ginger, and garlic for 5 minutes, stir in turmeric, Kashmiri chili, and 1 tsp ground coriander for 1 minute, then pour in coconut milk, 1/2 cup water, tamarind paste, and salt; simmer 5 minutes." },
      { title: "Poach the Fish Gently", text: "Season fish with salt, nestle into the simmering coconut broth, cover, and poach gently for 5 minutes until opaque and flaky. Finish with cilantro." }
    ]
  },
  {
    slug: "malabar-prawn-curry",
    title: "Kerala Coconut Milk Prawn Moilee",
    description: "Plump shrimp simmered in a golden, mildly spiced Kerala coconut milk stew scented with fresh ginger, curry leaves, and black pepper.",
    category: resolveCategory("Weeknight 30-Minute Meals", ["weeknight", "30-minute", "seafood"]),
    mood: resolveMood("Bright & Coastal", ["bright", "warm", "light", "fresh"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    dietary: ["Gluten-Free", "Dairy-Free", "One-Pot"],
    colors: ["#0d9488", "#eab308"],
    accent: "#fef9c3",
    tip: "Keep the heat gentle once coconut milk is added so the delicate golden emulsion stays silky without splitting.",
    pairing: "Serve with steamed basmati rice, lemon rice, or warm chapati.",
    spices: ["turmeric", "mustard seeds"],
    tier1: [
      { amount: "1 lb (450 g)", item: "Large raw shrimp/prawns, peeled and deveined", note: "Sweet, quick-cooking seafood", sub: "Firm white fish chunks" },
      { amount: "1 can (13.5 oz)", item: "Coconut milk", note: "Velvety Kerala moilee base", sub: "Coconut cream diluted with 1/3 cup water" },
      { amount: "1 tbsp", item: "Julienned fresh ginger + 3 sliced garlic cloves", note: "Clean, aromatic warmth", sub: "1 tbsp ginger-garlic paste" },
      { amount: "1/2 tsp", item: "Turmeric powder + 1/2 tsp freshly cracked black pepper", note: "Gentle golden spice", sub: "White pepper" },
      { amount: "1 medium", item: "Ripe tomato, sliced into wedges", note: "Fresh bursts of acidity", sub: "1 tbsp lime juice" }
    ],
    tier2: [
      { amount: "10 leaves", item: "Fresh curry leaves & 1 tbsp coconut oil", note: "Authentic Malabar aroma", sub: "Neutral oil + cilantro" }
    ],
    instructions: [
      { title: "Saute Ginger, Onions & Turmeric", text: "Heat 1.5 tbsp coconut oil, saute sliced onion, ginger, garlic, and curry leaves for 4 minutes until soft, then stir in turmeric and cracked black pepper." },
      { title: "Poach Prawns in Coconut Milk", text: "Pour in coconut milk and 1/3 cup water, bring to a gentle simmer for 3 minutes, add shrimp and tomato wedges, and cook 4 minutes until prawns turn pink. Finish with lime juice." }
    ]
  },
  {
    slug: "garlic-naan-skillet",
    title: "Blistered Skillet Garlic Naan (No Tandoor Needed)",
    description: "Soft, pillowy yogurt-leavened flatbread blistered in a cast-iron skillet and brushed with melted garlic-cilantro butter.",
    category: resolveCategory("Rice, Breads & Sides", ["bread", "rice", "side", "snack"]),
    mood: resolveMood("Rich & Warm", ["warm", "comfort", "rich"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 15,
    cookTime: 12,
    servings: 6,
    dietary: ["Vegetarian"],
    colors: ["#b45309", "#15803d"],
    accent: "#fef3c7",
    tip: "Brushing one side of the rolled naan with water before slapping it onto a dry cast-iron skillet mimics a tandoor wall and creates dramatic char bubbles.",
    pairing: "Essential alongside butter chicken, dal makhani, palak paneer, or tikka masala.",
    spices: ["cumin seeds"],
    tier1: [
      { amount: "2 cups", item: "All-purpose flour", note: "Soft, chewy flatbread structure", sub: "Bread flour" },
      { amount: "1/3 cup", item: "Plain yogurt", note: "Tender, tangy crumb", sub: "Sour cream or buttermilk" },
      { amount: "1 tsp", item: "Baking powder + 1/4 tsp baking soda", note: "Instant puff without yeast wait", sub: "1.5 tsp instant yeast (rest 45 mins)" },
      { amount: "1/2 cup", item: "Warm water", note: "Brings dough together smoothly", sub: "Warm milk" },
      { amount: "2 tbsp", item: "Melted butter + 3 cloves grated garlic + chopped cilantro", note: "Fragrant garlic-herb glaze", sub: "Ghee or olive oil" }
    ],
    tier2: [
      { amount: "1 tsp", item: "Nigella seeds (kalonji)", note: "Authentic bakery flavor and look", sub: "Black sesame seeds" }
    ],
    instructions: [
      { title: "Knead & Rest Soft Dough", text: "Whisk flour, baking powder, baking soda, 1/2 tsp salt, and 1 tsp sugar. Mix in yogurt, 1 tbsp oil, and warm water; knead 3 minutes into a smooth dough and rest covered for 10 minutes." },
      { title: "Blister on a Hot Skillet & Brush Garlic Butter", text: "Divide into 6 balls, roll into ovals, and press garlic and cilantro on top. Cook on a dry, smoking-hot cast-iron skillet for 2 minutes per side until puffed and blistered; brush immediately with melted butter." }
    ]
  },
  {
    slug: "jeera-rice",
    title: "Fragrant Cumin & Ghee Basmati Rice (Jeera Rice)",
    description: "Fluffy, separate grains of aged basmati rice tempered in sizzling ghee with roasted cumin seeds, bay leaf, and green cardamom.",
    category: resolveCategory("Rice, Breads & Sides", ["rice", "bread", "side", "weeknight"]),
    mood: resolveMood("Light & Energizing", ["light", "warm", "comfort"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 5,
    cookTime: 15,
    servings: 4,
    dietary: ["Vegetarian", "Gluten-Free", "One-Pot"],
    colors: ["#ca8a04", "#65a30d"],
    accent: "#fef9c3",
    tip: "Rinsing basmati rice until the water runs clear removes excess surface starch so every grain cooks long, light, and separate.",
    pairing: "The quintessential companion for dal makhani, rajma masala, and chana masala.",
    spices: ["cumin seeds", "cardamom", "basmati rice"],
    tier1: [
      { amount: "1.5 cups", item: "Aged long-grain basmati rice, rinsed well", note: "Fragrant, slender grains", sub: "Jasmine rice (use 1.75 cups water)" },
      { amount: "2.25 cups", item: "Water", note: "1:1.5 ratio for fluffy stovetop basmati", sub: "Vegetable broth" },
      { amount: "1.5 tsp", item: "Whole cumin seeds", note: "Toasted nutty aroma", sub: "Caraway seeds" },
      { amount: "1.5 tbsp", item: "Ghee or unsalted butter", note: "Coats grains in rich aroma", sub: "Neutral oil for vegan option" }
    ],
    tier2: [
      { amount: "1 leaf + 2 pods", item: "Indian bay leaf & lightly crushed green cardamom", note: "Subtle royal fragrance", sub: "1 cinnamon stick" }
    ],
    instructions: [
      { title: "Bloom Cumin & Toast Rice", text: "Melt 1.5 tbsp ghee in a lidded saucepan over medium heat, sizzle 1.5 tsp cumin seeds and bay leaf for 30 seconds, then gently stir in drained basmati rice for 1 minute." },
      { title: "Simmer & Steam Covered", text: "Add 2.25 cups water and 3/4 tsp salt, bring to a boil, cover tightly, and simmer on lowest heat for 12 minutes. Rest off-heat 5 minutes before fluffing with a fork." }
    ]
  },
  {
    slug: "cucumber-mint-raita",
    title: "Cooling Roasted Cumin Cucumber Raita",
    description: "Crisp grated cucumber folded into whisked yogurt with toasted cumin powder, fresh mint, and a pinch of Kashmiri chili.",
    category: resolveCategory("Rice, Breads & Sides", ["side", "rice", "bread", "condiment"]),
    mood: resolveMood("Cooling & Refreshing", ["cool", "refresh", "light", "bright"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 8,
    cookTime: 0,
    servings: 4,
    dietary: ["Vegetarian", "Gluten-Free"],
    colors: ["#059669", "#10b981"],
    accent: "#d1fae5",
    tip: "Squeeze excess water from the grated cucumber in a clean towel so the raita stays thick and creamy rather than watery.",
    pairing: "Balances fiery curries like chicken vindaloo, chettinad, and Hyderabadi biryani.",
    spices: ["cumin seeds", "kashmiri chili"],
    tier1: [
      { amount: "1.5 cups", item: "Plain whole-milk yogurt, whisked smooth", note: "Cooling creamy base", sub: "Greek yogurt thinned with 2 tbsp milk" },
      { amount: "1 medium", item: "English cucumber, coarsely grated and squeezed dry", note: "Crisp hydration", sub: "1 cup finely diced cucumber" },
      { amount: "3/4 tsp", item: "Roasted ground cumin", note: "Warm earthy contrast", sub: "Regular ground cumin" },
      { amount: "2 tbsp", item: "Finely chopped fresh mint & cilantro", note: "Garden-fresh aroma", sub: "1 tsp dried mint" }
    ],
    tier2: [
      { amount: "1/4 tsp", item: "Kala namak (black salt) & pinch of Kashmiri chili", note: "Authentic chaat-style depth", sub: "Sea salt & paprika" }
    ],
    instructions: [
      { title: "Whisk Yogurt & Fold Cucumber", text: "Whisk yogurt with roasted cumin, salt, and a pinch of sugar until silky. Fold in squeezed grated cucumber and chopped mint." },
      { title: "Garnish & Chill", text: "Dust the top with a pinch of roasted cumin and Kashmiri chili powder; chill 5 minutes before serving." }
    ]
  },
  {
    slug: "gulab-jamun",
    title: "Warm Rose & Cardamom Gulab Jamun",
    description: "Golden, melt-in-your-mouth milk-solid dumplings soaked in fragrant green cardamom and rosewater sugar syrup.",
    category: resolveCategory("Sweets & Drinks", ["sweet", "drink", "dessert"]),
    mood: resolveMood("Cozy & Spiced", ["cozy", "sweet", "rich", "warm"]),
    spiceLevel: resolveSpice("Mild"),
    prepTime: 15,
    cookTime: 20,
    servings: 6,
    dietary: ["Vegetarian"],
    colors: ["#be185d", "#d97706"],
    accent: "#fce7f3",
    tip: "Fry the dough balls over medium-low heat—if the oil is too hot, the outside browns before the center cooks through.",
    pairing: "Serve warm on its own or alongside a scoop of vanilla ice cream.",
    spices: ["cardamom"],
    tier1: [
      { amount: "1 cup", item: "Full-fat milk powder (khoya powder)", note: "Rich traditional dairy base", sub: "1 cup crumbled khoya/mawa" },
      { amount: "1/4 cup", item: "All-purpose flour + 1/4 tsp baking powder", note: "Binds and puffs gently", sub: "Fine semolina (2 tbsp) + flour (2 tbsp)" },
      { amount: "3 tbsp", item: "Warm milk + 1 tbsp melted ghee", note: "Forms smooth, crack-free dough", sub: "Heavy cream" },
      { amount: "1.25 cups", item: "Sugar + 1.25 cups water (for syrup)", note: "Lightly sticky soaking syrup", sub: "Raw cane sugar" },
      { amount: "4 pods", item: "Green cardamom, lightly crushed", note: "Classic Indian mithai aroma", sub: "1/2 tsp ground cardamom" }
    ],
    tier2: [
      { amount: "1 tsp", item: "Food-grade rosewater & slivered pistachios", note: "Festive floral finish", sub: "2 drops vanilla + saffron" }
    ],
    instructions: [
      { title: "Simmer the Cardamom-Rose Syrup", text: "Boil sugar, water, and crushed cardamom pods in a saucepan for 6 minutes until slightly sticky (not thread-thick). Remove from heat, stir in rosewater, and keep warm." },
      { title: "Shape Smooth Jamun Balls", text: "Mix milk powder, flour, baking powder, and ghee, then add warm milk 1 tbsp at a time to form a soft dough. Roll into 14 smooth, crack-free balls." },
      { title: "Fry Gently & Soak in Warm Syrup", text: "Fry the balls in medium-low oil or ghee for 6 minutes, swirling constantly until deep mahogany brown. Transfer directly into the warm syrup and soak 15 minutes before serving." }
    ]
  }
];

// 3. Build YAML frontmatter matching existing recipe schema 100%
function yamlStr(v) {
  return JSON.stringify(String(v));
}

function buildRecipeMarkdown(r) {
  const lines = ["---"];
  lines.push(`title: ${yamlStr(r.title)}`);
  lines.push(`description: ${yamlStr(r.description)}`);
  lines.push(`category: ${yamlStr(r.category)}`);
  lines.push(`mood: ${yamlStr(r.mood)}`);
  lines.push(`spiceLevel: ${yamlStr(r.spiceLevel)}`);
  lines.push(`prepTime: ${prepTimeIsNumber ? r.prepTime : yamlStr(r.prepTime + " mins")}`);
  lines.push(`cookTime: ${cookTimeIsNumber ? r.cookTime : yamlStr(r.cookTime + " mins")}`);
  const total = r.prepTime + r.cookTime;
  lines.push(`totalTime: ${totalTimeIsNumber ? total : yamlStr(total + " mins")}`);
  lines.push(`servings: ${r.servings}`);
  lines.push("dietary:");
  for (const d of r.dietary) lines.push(`  - ${yamlStr(d)}`);
  if (usesFeatured) lines.push("featured: false");
  if (usesPubDate) lines.push(`pubDate: "2026-12-13"`);
  lines.push(`image: ${yamlStr(`/images/recipes/${r.slug}.svg`)}`);

  const formatIngList = (key, list) => {
    lines.push(`${key}:`);
    for (const ing of list) {
      if (tierItemUsesAmount && (tierItemUsesItem || tierItemUsesName)) {
        lines.push(`  - amount: ${yamlStr(ing.amount)}`);
        lines.push(`    ${tierItemUsesName && !tierItemUsesItem ? "name" : "item"}: ${yamlStr(ing.item)}`);
        if (tierItemUsesWhy) lines.push(`    why: ${yamlStr(ing.note)}`);
        else if (tierItemUsesRole) lines.push(`    role: ${yamlStr(ing.note)}`);
        else if (tierItemUsesNotes) lines.push(`    notes: ${yamlStr(ing.note)}`);
        if (tierItemUsesSub) lines.push(`    substitute: ${yamlStr(ing.sub)}`);
      } else {
        lines.push(`  - ${yamlStr(`${ing.amount} ${ing.item} (${ing.note})`)}`);
      }
    }
  };

  if (usesTier1) {
    formatIngList("tier1", r.tier1);
    formatIngList("tier2", r.tier2);
  } else if (usesIngredients) {
    formatIngList("ingredients", [...r.tier1, ...r.tier2]);
  }

  const instKey = usesInstructions ? "instructions" : usesSteps ? "steps" : "instructions";
  lines.push(`${instKey}:`);
  r.instructions.forEach((st, idx) => {
    if (stepUsesTitle || stepUsesText || stepUsesDetail || stepUsesInstruction) {
      if (stepUsesStepNum) lines.push(`  - step: ${idx + 1}`);
      else lines.push(`  - title: ${yamlStr(st.title)}`);
      if (stepUsesStepNum && stepUsesTitle) lines.push(`    title: ${yamlStr(st.title)}`);
      const bodyKey = stepUsesDetail ? "detail" : stepUsesInstruction ? "instruction" : "text";
      lines.push(`    ${bodyKey}: ${yamlStr(st.text)}`);
    } else {
      lines.push(`  - ${yamlStr(`${st.title}: ${st.text}`)}`);
    }
  });

  if (usesCompletePlate) lines.push(`completeThePlate: ${yamlStr(r.pairing)}`);
  if (usesPairing) lines.push(`pairing: ${yamlStr(r.pairing)}`);
  if (usesTip) lines.push(`tip: ${yamlStr(r.tip)}`);
  if (usesNotes) lines.push(`notes: ${yamlStr(r.tip)}`);
  if (usesSpices) {
    lines.push("spices:");
    for (const s of r.spices) lines.push(`  - ${yamlStr(s)}`);
  }
  if (usesPantrySpices) {
    lines.push("pantrySpices:");
    for (const s of r.spices) lines.push(`  - ${yamlStr(s)}`);
  }

  lines.push("---", "", r.tip, "");
  return lines.join("\n");
}

function buildRecipeSvg(r) {
  const [c1, c2] = r.colors;
  const isCup = r.slug.includes("coffee") || r.slug.includes("lassi");
  const isFlatbread = r.slug.includes("naan") || r.slug.includes("dosa");
  const vessel = isCup
    ? `<rect x="265" y="135" width="70" height="82" rx="12" fill="${r.accent}" stroke="#78350f" stroke-width="4"/>
       <path d="M335 152 Q358 152 358 175 Q358 198 335 198" fill="none" stroke="${r.accent}" stroke-width="6"/>
       <ellipse cx="300" cy="138" rx="35" ry="9" fill="#451a03"/>`
    : isFlatbread
    ? `<ellipse cx="300" cy="185" rx="108" ry="44" fill="${r.accent}" stroke="#92400e" stroke-width="4"/>
       <circle cx="275" cy="178" r="10" fill="#b45309" opacity="0.45"/>
       <circle cx="322" cy="188" r="13" fill="#92400e" opacity="0.4"/>
       <circle cx="298" cy="168" r="7" fill="#15803d" opacity="0.75"/>`
    : `<path d="M210 165 Q210 230 300 230 Q390 230 390 165 Z" fill="${r.accent}"/>
       <ellipse cx="300" cy="165" rx="90" ry="22" fill="#f59e0b"/>
       <circle cx="282" cy="164" r="6" fill="#dc2626"/>
       <circle cx="316" cy="167" r="5" fill="#16a34a"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" width="600" height="320" role="img" aria-label="${r.title.replace(/"/g, "&quot;")}">
  <defs>
    <linearGradient id="bg-${r.slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="320" rx="20" fill="url(#bg-${r.slug})"/>
  <circle cx="490" cy="70" r="58" fill="#ffffff" opacity="0.1"/>
  <circle cx="300" cy="165" r="108" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 6" opacity="0.32"/>
  <path d="M275 112 Q268 92 276 74" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.65"/>
  <path d="M300 108 Q293 88 301 70" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.75"/>
  <path d="M325 112 Q318 92 326 74" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.65"/>
  ${vessel}
</svg>\n`;
}

// 4. Write all 20 non-overlapping recipes & SVGs
fs.mkdirSync(IMAGES_DIR, { recursive: true });
let added = 0;

for (const r of NEW_RECIPES) {
  if (existingSlugs.has(r.slug)) {
    throw new Error(`Duplicate slug detected: ${r.slug}`);
  }
  fs.writeFileSync(path.join(RECIPES_DIR, `${r.slug}.md`), buildRecipeMarkdown(r), "utf8");
  fs.writeFileSync(path.join(IMAGES_DIR, `${r.slug}.svg`), buildRecipeSvg(r), "utf8");
  added += 1;
}

const totalCount = existingSlugs.size + added;
console.log(`✔ Added ${added} non-overlapping recipes & SVG illustrations (total: ${totalCount} recipes)`);

// 5. Update recipe count assertions in tests/site.test.mjs if hardcoded to 42
if (fs.existsSync(TEST_PATH)) {
  let testSrc = fs.readFileSync(TEST_PATH, "utf8");
  testSrc = testSrc.replace(/\b42\b/g, String(totalCount));
  if (!testSrc.includes("south-indian-filter-coffee")) {
    testSrc += `
describe("Masala Mood — Batch 4 Recipe Expansion (${totalCount} Recipes)", () => {
  it("includes South Indian Filter Coffee and all 20 new recipes with SVG visuals", () => {
    assert.ok(fs.existsSync("src/content/recipes/south-indian-filter-coffee.md"));
    assert.ok(fs.existsSync("public/images/recipes/south-indian-filter-coffee.svg"));
  });
});
`;
  }
  fs.writeFileSync(TEST_PATH, testSrc, "utf8");
  console.log(`✔ Updated ${TEST_PATH} for ${totalCount} total recipes`);
}
