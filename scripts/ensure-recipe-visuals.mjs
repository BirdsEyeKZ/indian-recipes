import fs from "node:fs";
import path from "node:path";

fs.mkdirSync("public/images/recipes", { recursive: true });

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
const files = fs.readdirSync(recipesDir).filter((f) => f.endsWith(".md"));
let synced = 0;

for (const file of files) {
  const slug = file.replace(/\.md$/, "");
  const fullPath = path.join(recipesDir, file);
  let md = fs.readFileSync(fullPath, "utf8");
  const normalizedIso = md.replace(
    /^((?:prep|cook|total)TimeISO:\s*["']?)(\d+[A-Za-z0-9]+)(["']?\s*)$/gm,
    (_m, prefix, val, suffix) => `${prefix}PT${val.toUpperCase()}${suffix}`
  );
  if (normalizedIso !== md) {
    md = normalizedIso;
    fs.writeFileSync(fullPath, md, "utf8");
  }

  const imgMatch = md.match(/^image:\s*["']?([^"'\n]+)["']?/m);
  const currentImg = imgMatch ? imgMatch[1].trim() : "";
  const diskImgPath = currentImg.startsWith("/")
    ? path.join(path.resolve("public"), currentImg)
    : "";

  if (!currentImg || (diskImgPath && !fs.existsSync(diskImgPath))) {
    const titleMatch = md.match(/^title:\s*(.+)$/m);
    const catMatch = md.match(/^category:\s*(.+)$/m);
    const title = titleMatch ? titleMatch[1].replace(/^["']|["']$/g, "") : slug;
    const category = catMatch ? catMatch[1].replace(/^["']|["']$/g, "") : "Starter Classics";
    const pal = CATEGORY_PALETTES[category] || CATEGORY_PALETTES["Starter Classics"];

    const svgRel = `/images/recipes/${slug}.svg`;
    const svgOut = path.join(path.resolve("public/images/recipes"), `${slug}.svg`);
    if (!fs.existsSync(svgOut)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270">
  <defs>
    <linearGradient id="bg-${slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pal.c1}"/>
      <stop offset="100%" stop-color="${pal.c2}"/>
    </linearGradient>
  </defs>
  <rect width="480" height="270" fill="url(#bg-${slug})"/>
  <circle cx="240" cy="135" r="118" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="2" stroke-dasharray="6 6"/>
  <path d="M126 124 C126 184 176 206 240 206 C304 206 354 184 354 124 Z" fill="#FDE68A"/>
  <ellipse cx="240" cy="124" rx="114" ry="30" fill="#FFFBEB"/>
  <ellipse cx="240" cy="126" rx="102" ry="24" fill="${pal.curry}"/>
  <circle cx="232" cy="122" r="6" fill="${pal.garnish}"/>
  <circle cx="252" cy="127" r="5" fill="${pal.garnish}"/>
</svg>`;
      fs.writeFileSync(svgOut, svg, "utf8");
    }

    if (/^image:/m.test(md)) {
      md = md.replace(/^image:.*$/m, `image: ${JSON.stringify(svgRel)}`);
    } else {
      md = md.replace(/^pantryIds:/m, `image: ${JSON.stringify(svgRel)}\nimageAlt: ${JSON.stringify(title)}\npantryIds:`);
    }
    fs.writeFileSync(fullPath, md, "utf8");
    synced++;
  }
}

if (synced > 0) {
  console.log(`Synced missing dish artwork for ${synced} recipe(s).`);
}
