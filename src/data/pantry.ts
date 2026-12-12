export interface PantryItem {
  id: string;
  name: string;
  beginnerNote: string;
  tier: "Essential" | "Authentic Upgrade";
  affiliateUrl: string;
}

export const PANTRY_CATALOG: Record<string, PantryItem> = {
  "garam-masala": {
    id: "garam-masala",
    name: "Organic Garam Masala (4 oz)",
    beginnerNote: "Warm, sweet-savory finishing spice—adds depth without chili heat.",
    tier: "Essential",
    affiliateUrl: "https://www.amazon.com/s?k=organic+garam+masala&tag=YOUR-TAG-20",
  },
  "cumin-seeds": {
    id: "cumin-seeds",
    name: "Whole Cumin Seeds (Jeera)",
    beginnerNote: "Sizzled in hot oil at the start for a nutty, toasted crunch.",
    tier: "Authentic Upgrade",
    affiliateUrl: "https://www.amazon.com/s?k=whole+cumin+seeds&tag=YOUR-TAG-20",
  },
  "kasuri-methi": {
    id: "kasuri-methi",
    name: "Dried Fenugreek Leaves (Kasuri Methi)",
    beginnerNote: "Crushed at the end for that signature restaurant curry aroma.",
    tier: "Authentic Upgrade",
    affiliateUrl: "https://www.amazon.com/s?k=kasuri+methi+dried+fenugreek&tag=YOUR-TAG-20",
  },
  "kashmiri-chili": {
    id: "kashmiri-chili",
    name: "Kashmiri Red Chili Powder",
    beginnerNote: "Gives curries a vibrant restaurant red color with mild, fruity heat.",
    tier: "Authentic Upgrade",
    affiliateUrl: "https://www.amazon.com/s?k=kashmiri+red+chili+powder&tag=YOUR-TAG-20",
  },
  "turmeric-powder": {
    id: "turmeric-powder",
    name: "High-Curcumin Ground Turmeric",
    beginnerNote: "Foundational golden spice for dals, vegetable stir-fries, and curries.",
    tier: "Essential",
    affiliateUrl: "https://www.amazon.com/s?k=organic+turmeric+powder&tag=YOUR-TAG-20",
  },
  "basmati-rice": {
    id: "basmati-rice",
    name: "Aged Extra-Long Grain Basmati Rice",
    beginnerNote: "Cooks into separate, fluffy, aromatic grains that soak up curry gravy.",
    tier: "Essential",
    affiliateUrl: "https://www.amazon.com/s?k=aged+basmati+rice&tag=YOUR-TAG-20",
  },
  "skillet-12": {
    id: "skillet-12",
    name: "12-Inch Heavy-Bottomed Skillet",
    beginnerNote: "Wide surface area browns onions evenly without steaming them.",
    tier: "Essential",
    affiliateUrl: "https://www.amazon.com/s?k=12+inch+stainless+steel+skillet&tag=YOUR-TAG-20",
  },
  "masala-dabba": {
    id: "masala-dabba",
    name: "Stainless Steel Indian Spice Tin (Masala Dabba)",
    beginnerNote: "Keeps your 7 core spices in one airtight tin with a built-in spoon.",
    tier: "Authentic Upgrade",
    affiliateUrl: "https://www.amazon.com/s?k=indian+masala+dabba+spice+box&tag=YOUR-TAG-20",
  },
};
