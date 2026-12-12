import fs from "node:fs";
import path from "node:path";

fs.mkdirSync("public/images/spices", { recursive: true });
fs.mkdirSync("public/images/recipes", { recursive: true });

// 1. Generate vibrant, layered SVG illustrations for all 7 spices & tools
const SPICE_ART = {
  "garam-masala": {
    bg1: "#7C2D12", bg2: "#D97706", bowl: "#FEF3C7", mound: "#9A3412", accent: "#FBBF24",
    label: "Garam Masala", sub: "Warming Blend",
  },
  "cumin-seeds": {
    bg1: "#78350F", bg2: "#B45309", bowl: "#FEF3C7", mound: "#92400E", accent: "#FDE68A",
    label: "Cumin Seeds", sub: "Earthy & Nutty",
  },
  "kasuri-methi": {
    bg1: "#064E3B", bg2: "#0F766E", bowl: "#ECFDF5", mound: "#15803D", accent: "#6EE7B7",
    label: "Kasuri Methi", sub: "Fenugreek Leaves",
  },
  "kashmiri-chili": {
    bg1: "#881337", bg2: "#E11D48", bowl: "#FFE4E6", mound: "#BE123C", accent: "#FDA4AF",
    label: "Kashmiri Chili", sub: "Vibrant Crimson",
  },
  "turmeric-powder": {
    bg1: "#92400E", bg2: "#F59E0B", bowl: "#FFFBEB", mound: "#D97706", accent: "#FDE047",
    label: "Turmeric", sub: "Golden Haldi",
  },
  "basmati-rice": {
    bg1: "#115E59", bg2: "#0D9488", bowl: "#F0FDFA", mound: "#FFFFFF", accent: "#99F6E4",
    label: "Basmati Rice", sub: "Aged Long-Grain",
  },
  "skillet-12": {
    bg1: "#312E81", bg2: "#4F46E5", bowl: "#EEF2FF", mound: "#374151", accent: "#C7D2FE",
    label: "12-Inch Skillet", sub: "Deep Tri-Ply Pan",
  },
};

for (const [id, s] of Object.entries(SPICE_ART)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
  <defs>
    <linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${s.bg1}"/>
      <stop offset="100%" stop-color="${s.bg2}"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="320" height="200" fill="url(#g-${id})"/>
  <rect width="320" height="200" fill="url(#glow-${id})"/>
  <circle cx="275" cy="35" r="52" fill="${s.accent}" fill-opacity="0.12"/>
  <circle cx="42" cy="172" r="44" fill="#FFFFFF" fill-opacity="0.08"/>
  <!-- Spice mound -->
  <path d="M98 112 Q160 54 222 112 Z" fill="${s.mound}"/>
  <circle cx="145" cy="96" r="3" fill="${s.accent}" fill-opacity="0.7"/>
  <circle cx="164" cy="86" r="2.5" fill="${s.accent}" fill-opacity="0.8"/>
  <circle cx="178" cy="100" r="3" fill="${s.accent}" fill-opacity="0.7"/>
  <!-- Hammered brass/ceramic bowl -->
  <path d="M88 110 C88 152 120 168 160 168 C200 168 232 152 232 110 Z" fill="${s.bowl}"/>
  <rect x="128" y="167" width="64" height="7" rx="3.5" fill="${s.accent}"/>
  <ellipse cx="160" cy="110" rx="72" ry="8" fill="#FFFFFF" fill-opacity="0.45"/>
</svg>`;
  fs.writeFileSync(path.join("public/images/spices", `${id}.svg`), svg, "utf8");
}

// 2. Update src/data/pantry.ts to add image & imageAlt while keeping existing MONETIZATION_CONFIG
const pantryPath = path.resolve("src/data/pantry.ts");
let pantryCode = fs.readFileSync(pantryPath, "utf8");
if (!pantryCode.includes("image: string;")) {
  pantryCode = pantryCode.replace(
    "affiliateUrl: string;\n}",
    "image: string;\n  imageAlt: string;\n  affiliateUrl: string;\n}"
  );
}
for (const [id, s] of Object.entries(SPICE_ART)) {
  const imgLine = `image: "/images/spices/${id}.svg",\n    imageAlt: "${s.label} — ${s.sub}",`;
  if (!pantryCode.includes(`/images/spices/${id}.svg`)) {
    const blockRegex = new RegExp(`("${id}":\\s*\\{[\\s\\S]*?searchQuery:\\s*"[^"]+",)`);
    pantryCode = pantryCode.replace(blockRegex, `$1\n    ${imgLine}`);
  }
}
fs.writeFileSync(pantryPath, pantryCode, "utf8");

// 3. Generate tailored SVG dish illustrations for every recipe in src/content/recipes/
const CATEGORY_PALETTES = {
  "Starter Classics": { c1: "#9A3412", c2: "#EA580C", curry: "#D97706", garnish: "#16A34A", side: "#FEF3C7" },
  "Weeknight 30-Minute Meals": { c1: "#115E59", c2: "#0D9488", curry: "#EAB308", garnish: "#DC2626", side: "#FFFBEB" },
  "Comforting Dals & Lentils": { c1: "#92400E", c2: "#F59E0B", curry: "#FBBF24", garnish: "#15803D", side: "#FEF9C3" },
  "Vegetable Mains": { c1: "#065F46", c2: "#059669", curry: "#16A34A", garnish: "#F59E0B", side: "#ECFDF5" },
  "Street Food & Snacks": { c1: "#881337", c2: "#E11D48", curry: "#F97316", garnish: "#10B981", side: "#FFF1F2" },
  "Beyond the Takeaway Menu": { c1: "#4C1D95", c2: "#7C3AED", curry: "#DC2626", garnish: "#FDE047", side: "#F5F3FF" },
  "Sides & Breads": { c1: "#78350F", c2: "#D97706", curry: "#FDE68A", garnish: "#059669", side: "#FFFBEB" },
};

const recipesDir = path.resolve("src/content/recipes");
const recipeFiles = fs.readdirSync(recipesDir).filter((f) => f.endsWith(".md"));
let updatedCount = 0;

for (const file of recipeFiles) {
  const slug = file.replace(/\.md$/, "");
  const fullPath = path.join(recipesDir, file);
  let md = fs.readFileSync(fullPath, "utf8");

  const titleMatch = md.match(/^title:\s*(.+)$/m);
  const catMatch = md.match(/^category:\s*(.+)$/m);
  const title = titleMatch ? titleMatch[1].replace(/^["']|["']$/g, "") : slug;
  const category = catMatch ? catMatch[1].replace(/^["']|["']$/g, "") : "Starter Classics";
  const pal = CATEGORY_PALETTES[category] || CATEGORY_PALETTES["Starter Classics"];

  // Deterministic motif variation from slug hash
  let hash = 0;
  for (let i = 0; i < slug.length; i++) hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  const isSkillet = slug.includes("skillet") || slug.includes("tikka") || slug.includes("bhaji") || slug.includes("poriyal");
  const isFlatbreadOrSnack = category === "Sides & Breads" || category === "Street Food & Snacks";

  const centerArtwork = isFlatbreadOrSnack
    ? `<!-- Golden naan / samosa / snack platter -->
       <ellipse cx="240" cy="145" rx="126" ry="72" fill="#FFFBEB" stroke="#FDE68A" stroke-width="4"/>
       <ellipse cx="220" cy="140" rx="74" ry="44" fill="#F59E0B"/>
       <ellipse cx="262" cy="148" rx="64" ry="38" fill="#FBBF24"/>
       <circle cx="205" cy="132" r="8" fill="#92400E" fill-opacity="0.45"/>
       <circle cx="242" cy="144" r="10" fill="#92400E" fill-opacity="0.35"/>
       <circle cx="272" cy="138" r="7" fill="#92400E" fill-opacity="0.4"/>
       <!-- Small chutney bowls -->
       <circle cx="332" cy="112" r="24" fill="#FFFFFF"/>
       <circle cx="332" cy="112" r="18" fill="#16A34A"/>
       <circle cx="144" cy="176" r="22" fill="#FFFFFF"/>
       <circle cx="144" cy="176" r="16" fill="#E11D48"/>`
    : isSkillet
    ? `<!-- Cast-iron / copper skillet -->
       <rect x="330" y="132" width="84" height="16" rx="8" fill="#1F2937"/>
       <circle cx="235" cy="142" r="96" fill="#1F2937"/>
       <circle cx="235" cy="142" r="84" fill="${pal.curry}"/>
       <circle cx="205" cy="124" r="18" fill="${pal.side}" fill-opacity="0.88"/>
       <circle cx="255" cy="126" r="16" fill="${pal.side}" fill-opacity="0.88"/>
       <circle cx="228" cy="162" r="19" fill="${pal.side}" fill-opacity="0.88"/>
       <circle cx="265" cy="158" r="14" fill="${pal.garnish}"/>
       <circle cx="198" cy="155" r="10" fill="${pal.garnish}"/>`
    : `<!-- Brass kadhai / curry bowl + rice side -->
       <ellipse cx="240" cy="196" rx="140" ry="22" fill="#000000" fill-opacity="0.22"/>
       <path d="M126 124 C126 184 176 206 240 206 C304 206 354 184 354 124 Z" fill="#FDE68A"/>
       <ellipse cx="240" cy="124" rx="114" ry="30" fill="#FFFBEB"/>
       <ellipse cx="240" cy="126" rx="102" ry="24" fill="${pal.curry}"/>
       <!-- Cream swirl & herbs -->
       <path d="M195 125 Q240 112 285 126 Q240 138 205 128" stroke="#FFFBEB" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.85"/>
       <circle cx="232" cy="122" r="6" fill="${pal.garnish}"/>
       <circle cx="252" cy="127" r="5" fill="${pal.garnish}"/>
       <circle cx="220" cy="130" r="4" fill="${pal.garnish}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270">
  <defs>
    <linearGradient id="bg-${slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pal.c1}"/>
      <stop offset="100%" stop-color="${pal.c2}"/>
    </linearGradient>
    <radialGradient id="spot-${slug}" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="480" height="270" fill="url(#bg-${slug})"/>
  <rect width="480" height="270" fill="url(#spot-${slug})"/>
  <!-- Decorative spice mandala rings -->
  <circle cx="240" cy="135" r="122" fill="none" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="2" stroke-dasharray="6 6"/>
  <circle cx="420" cy="46" r="48" fill="#FBBF24" fill-opacity="0.16"/>
  <circle cx="58" cy="224" r="56" fill="#FFFFFF" fill-opacity="0.1"/>
  <!-- Rising aroma steam -->
  <path d="M204 78 C196 62 212 52 204 36" stroke="#FFFBEB" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.55"/>
  <path d="M240 72 C232 56 248 46 240 30" stroke="#FFFBEB" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.65"/>
  <path d="M276 78 C268 62 284 52 276 36" stroke="#FFFBEB" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.55"/>
  ${centerArtwork}
</svg>`;

  const svgRelPath = `/images/recipes/${slug}.svg`;
  fs.writeFileSync(path.join("public/images/recipes", `${slug}.svg`), svg, "utf8");

  // Only set image if recipe does not already have a custom .jpg/.png/.webp
  const hasRealPhoto = /^image:\s*["']?\/images\/recipes\/.*\.(jpg|jpeg|png|webp)/im.test(md);
  if (!hasRealPhoto) {
    if (/^image:/m.test(md)) {
      md = md.replace(/^image:.*$/m, `image: ${JSON.stringify(svgRelPath)}`);
    } else {
      md = md.replace(/^pantryIds:/m, `image: ${JSON.stringify(svgRelPath)}\nimageAlt: ${JSON.stringify(title)}\npantryIds:`);
    }
    fs.writeFileSync(fullPath, md, "utf8");
    updatedCount++;
  }
}

console.log(`Generated 7 spice illustrations and linked visuals across ${updatedCount} recipes.`);
