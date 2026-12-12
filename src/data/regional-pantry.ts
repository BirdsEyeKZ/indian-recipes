export type RegionCode = "US" | "UK" | "NL" | "DE" | "CA" | "IN";

export interface RegionConfig {
  code: RegionCode;
  label: string;
  mainstreamStores: string;
  specialtyGrocerTerm: string;
  amazonDomain: string;
  affiliateTag: string;
  aliases: Record<string, string>;
  aisleHints: Record<string, { where: "Supermarket" | "South Asian Grocer"; tip: string }>;
}

export const REGIONS: Record<RegionCode, RegionConfig> = {
  US: {
    code: "US",
    label: "United States",
    mainstreamStores: "Walmart, Kroger, Whole Foods, Trader Joe's",
    specialtyGrocerTerm: "Indian grocery store",
    amazonDomain: "amazon.com",
    affiliateTag: "YOUR-US-TAG-20",
    aliases: { "Fresh cilantro": "Fresh cilantro", "kosher salt": "kosher salt" },
    aisleHints: {
      "garam masala": { where: "Supermarket", tip: "Standard spice aisle (McCormick / Simply Organic)." },
      "kasuri methi": { where: "South Asian Grocer", tip: "Dried herbs rack at Patel Brothers or any Indian grocer." },
      "whole cumin seeds": { where: "Supermarket", tip: "Check the international/Mexican aisle ('comino entero') for value bags." },
    },
  },
  UK: {
    code: "UK",
    label: "United Kingdom",
    mainstreamStores: "Tesco, Sainsbury's, Asda, Morrisons",
    specialtyGrocerTerm: "Indian supermarket",
    amazonDomain: "amazon.co.uk",
    affiliateTag: "YOUR-UK-TAG-21",
    aliases: { "Fresh cilantro": "Fresh coriander", "kosher salt": "sea salt flakes" },
    aisleHints: {
      "garam masala": { where: "Supermarket", tip: "World Foods aisle (TRS, Natco, or Schwartz)." },
      "kasuri methi": { where: "Supermarket", tip: "Larger Tesco/Asda World Foods aisles or local Asian grocers." },
      "whole cumin seeds": { where: "Supermarket", tip: "Buy 100g+ pouches in the World Foods aisle." },
    },
  },
  NL: {
    code: "NL",
    label: "Netherlands",
    mainstreamStores: "Albert Heijn, Jumbo, Lidl",
    specialtyGrocerTerm: "Indian toko OR Amazing Oriental",
    amazonDomain: "amazon.nl",
    affiliateTag: "YOUR-NL-TAG-21",
    aliases: { "Fresh cilantro": "Verse koriander", "kosher salt": "grof zeezout" },
    aisleHints: {
      "garam masala": { where: "Supermarket", tip: "Albert Heijn & Jumbo (Jonnie Boer or Verstegen jars)." },
      "kasuri methi": { where: "South Asian Grocer", tip: "Amazing Oriental or local Indian/Surinamese tokos." },
      "whole cumin seeds": { where: "Supermarket", tip: "Labeled as 'komijnzaad' in the spice aisle." },
    },
  },
  DE: {
    code: "DE",
    label: "Germany",
    mainstreamStores: "REWE, Edeka, Kaufland",
    specialtyGrocerTerm: "Indischer Supermarkt OR Asia Markt",
    amazonDomain: "amazon.de",
    affiliateTag: "YOUR-DE-TAG-21",
    aliases: { "Fresh cilantro": "Frischer Koriander", "kosher salt": "Meersalz" },
    aisleHints: {
      "garam masala": { where: "Supermarket", tip: "Larger REWE or Edeka spice sections (Ostmann / Fuchs)." },
      "kasuri methi": { where: "South Asian Grocer", tip: "Indischer Supermarkt or Asia Markt." },
      "whole cumin seeds": { where: "Supermarket", tip: "Labeled 'Kreuzkümmel ganz' (avoid 'Kümmel', which is caraway)." },
    },
  },
  CA: {
    code: "CA",
    label: "Canada",
    mainstreamStores: "No Frills, Loblaws, Metro, Walmart",
    specialtyGrocerTerm: "Indian grocery store",
    amazonDomain: "amazon.ca",
    affiliateTag: "YOUR-CA-TAG-20",
    aliases: { "Fresh cilantro": "Fresh cilantro", "kosher salt": "kosher salt" },
    aisleHints: {
      "garam masala": { where: "Supermarket", tip: "International aisle (Suraj or Club House)." },
      "kasuri methi": { where: "South Asian Grocer", tip: "South Asian grocers or FreshCo international aisles." },
      "whole cumin seeds": { where: "Supermarket", tip: "International spice section." },
    },
  },
  IN: {
    code: "IN",
    label: "India",
    mainstreamStores: "Local Kirana, Blinkit, Zepto, BigBasket",
    specialtyGrocerTerm: "kirana store",
    amazonDomain: "amazon.in",
    affiliateTag: "YOUR-IN-TAG-21",
    aliases: { "Fresh cilantro": "Fresh coriander leaves (dhania)", "kosher salt": "regular table or rock salt" },
    aisleHints: {
      "garam masala": { where: "Supermarket", tip: "Any local kirana store or instant delivery app." },
      "kasuri methi": { where: "Supermarket", tip: "Standard pantry staple (MDH / Everest)." },
      "whole cumin seeds": { where: "Supermarket", tip: "Standard jeera available everywhere." },
    },
  },
};
