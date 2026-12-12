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
  "skillet-12": {
    id: "skillet-12",
    name: "12-Inch Heavy-Bottomed Skillet",
    beginnerNote: "Wide surface area browns onions evenly without steaming them.",
    tier: "Essential",
    affiliateUrl: "https://www.amazon.com/s?k=12+inch+stainless+steel+skillet&tag=YOUR-TAG-20",
  },
};
