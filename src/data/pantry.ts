export interface PantryProduct {
  id: string;
  name: string;
  tier: "Essential Spice" | "Flavor Upgrade" | "Pantry Staple" | "Helpful Gear";
  beginnerNote: string;
  searchQuery: string;
  image: string;
  imageAlt: string;
  affiliateUrl: string;
}

export const MONETIZATION_CONFIG = {
  defaultAmazonTag: "YOUR-TAG-20",
  supportUrl: "https://buymeacoffee.com/birdseye",
  supportLabel: "Buy Me a Chai (Support Free Recipes)",
  supportDescription:
    "Keep these recipes free and ad-light—grab our printable kitchen reference or support future recipe testing.",
  adsenseClientId: "",
  adsenseSlotId: "",
};

export const PANTRY_CATALOG: Record<string, PantryProduct> = {
  "garam-masala": {
    id: "garam-masala",
    name: "Whole or Ground Garam Masala",
    tier: "Essential Spice",
    beginnerNote: "Add at the very end of cooking so the sweet, warming aroma stays bright.",
    searchQuery: "garam masala spice",
    image: "/images/spices/garam-masala.svg",
    imageAlt: "Garam Masala — Warming Blend",
    affiliateUrl: "https://www.amazon.com/s?k=garam+masala+spice&tag=birdseyekz-20",
  },
  "cumin-seeds": {
    id: "cumin-seeds",
    name: "Whole Cumin Seeds (Jeera)",
    tier: "Essential Spice",
    beginnerNote: "Sizzle in hot oil for 20 seconds at the start to build a nutty, savory base.",
    searchQuery: "whole cumin seeds",
    image: "/images/spices/cumin-seeds.svg",
    imageAlt: "Cumin Seeds — Earthy & Nutty",
    affiliateUrl: "https://www.amazon.com/s?k=whole+cumin+seeds&tag=birdseyekz-20",
  },
  "kasuri-methi": {
    id: "kasuri-methi",
    name: "Dried Fenugreek Leaves (Kasuri Methi)",
    tier: "Flavor Upgrade",
    beginnerNote: "Crush a pinch between your palms over butter chicken or paneer for restaurant flavor.",
    searchQuery: "kasuri methi dried fenugreek leaves",
    image: "/images/spices/kasuri-methi.svg",
    imageAlt: "Kasuri Methi — Fenugreek Leaves",
    affiliateUrl: "https://www.amazon.com/s?k=kasuri+methi+dried+fenugreek+leaves&tag=birdseyekz-20",
  },
  "kashmiri-chili": {
    id: "kashmiri-chili",
    name: "Kashmiri Red Chili Powder",
    tier: "Flavor Upgrade",
    beginnerNote: "Gives rich crimson color with gentle warmth—roughly 1/4 the heat of cayenne.",
    searchQuery: "kashmiri red chili powder",
    image: "/images/spices/kashmiri-chili.svg",
    imageAlt: "Kashmiri Chili — Vibrant Crimson",
    affiliateUrl: "https://www.amazon.com/s?k=kashmiri+red+chili+powder&tag=birdseyekz-20",
  },
  "turmeric-powder": {
    id: "turmeric-powder",
    name: "Ground Turmeric (Haldi)",
    tier: "Essential Spice",
    beginnerNote: "Use 1/2 teaspoon per pot for earthy warmth and golden color.",
    searchQuery: "organic turmeric powder",
    image: "/images/spices/turmeric-powder.svg",
    imageAlt: "Turmeric — Golden Haldi",
    affiliateUrl: "https://www.amazon.com/s?k=organic+turmeric+powder&tag=birdseyekz-20",
  },
  "basmati-rice": {
    id: "basmati-rice",
    name: "Aged Extra-Long Grain Basmati Rice",
    tier: "Pantry Staple",
    beginnerNote: "Rinse until water runs clear for fluffy, separate grains every time.",
    searchQuery: "aged extra long grain basmati rice",
    image: "/images/spices/basmati-rice.svg",
    imageAlt: "Basmati Rice — Aged Long-Grain",
    affiliateUrl: "https://www.amazon.com/s?k=aged+extra+long+grain+basmati+rice&tag=birdseyekz-20",
  },
  "skillet-12": {
    id: "skillet-12",
    name: "12-Inch Deep Stainless or Tri-Ply Skillet",
    tier: "Helpful Gear",
    beginnerNote: "Wide surface area browns onions evenly and holds a full 4-serving curry.",
    searchQuery: "12 inch deep stainless steel saute pan with lid",
    image: "/images/spices/skillet-12.svg",
    imageAlt: "12-Inch Skillet — Deep Tri-Ply Pan",
    affiliateUrl: "https://www.amazon.com/s?k=12+inch+deep+stainless+steel+saute+pan+with+lid&tag=birdseyekz-20",
  },
};
