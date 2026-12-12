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
      "turmeric": { where: "Supermarket", tip: "Standard spice aisle; buy small jars for fresher color." },
      "cumin": { where: "Supermarket", tip: "Check the international/Mexican aisle ('comino') for larger value bags." },
      "coriander": { where: "Supermarket", tip: "Found next to cumin in any supermarket spice rack." },
      "kasuri methi": { where: "South Asian Grocer", tip: "Dried herbs rack at Patel Brothers or any Indian grocer." },
      "paneer": { where: "South Asian Grocer", tip: "Refrigerated dairy case at Indian grocers, Whole Foods, or Costco." },
      "basmati rice": { where: "Supermarket", tip: "Look for 'aged' extra-long grain white basmati in the rice aisle." },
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
      "turmeric": { where: "Supermarket", tip: "World Foods aisle pouches offer better value than small jars." },
      "cumin": { where: "Supermarket", tip: "Available in both standard spice racks and World Foods pouches." },
      "coriander": { where: "Supermarket", tip: "World Foods aisle (TRS / Natco)." },
      "kasuri methi": { where: "Supermarket", tip: "Larger Tesco/Asda World Foods aisles or local Asian grocers." },
      "paneer": { where: "Supermarket", tip: "Chilled cheese aisle at Tesco, Sainsbury's, and Asda." },
      "basmati rice": { where: "Supermarket", tip: "Tilda or Kohinoor bags in the rice aisle." },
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
      "garam masala": { where: "Supermarket", tip: "Albert Heijn & Jumbo (Jonnie Boer or Verstegen spice jars)." },
      "turmeric": { where: "Supermarket", tip: "Labeled 'kurkuma' or 'koenjit' in the spice aisle." },
      "cumin": { where: "Supermarket", tip: "Labeled 'komijn' or 'djinten' at Albert Heijn & Jumbo." },
      "coriander": { where: "Supermarket", tip: "Labeled 'koriander' or 'ketoembar' in the spice section." },
      "kasuri methi": { where: "South Asian Grocer", tip: "Stocked at Amazing Oriental or local Indian/Surinamese tokos." },
      "paneer": { where: "South Asian Grocer", tip: "Chilled section at Amazing Oriental or local Indian toko." },
      "basmati rice": { where: "Supermarket", tip: "Lassie or Tilda basmati in the rice aisle." },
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
      "turmeric": { where: "Supermarket", tip: "Labeled 'Kurkuma' in the standard spice aisle." },
      "cumin": { where: "Supermarket", tip: "Labeled 'Kreuzkümmel' (avoid 'Kümmel', which is caraway)." },
      "coriander": { where: "Supermarket", tip: "Labeled 'Koriander gemahlen' in the spice aisle." },
      "kasuri methi": { where: "South Asian Grocer", tip: "Indischer Supermarkt or Asia Markt." },
      "paneer": { where: "South Asian Grocer", tip: "Refrigerated section at Indischer Supermarkt or Asia Markt." },
      "basmati rice": { where: "Supermarket", tip: "Available at REWE, Edeka, and Lidl." },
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
      "turmeric": { where: "Supermarket", tip: "International spice section." },
      "cumin": { where: "Supermarket", tip: "International spice section." },
      "coriander": { where: "Supermarket", tip: "International spice section." },
      "kasuri methi": { where: "South Asian Grocer", tip: "South Asian grocers or FreshCo international aisles." },
      "paneer": { where: "Supermarket", tip: "Chilled deli/cheese section at Loblaws, FreshCo, or Walmart." },
      "basmati rice": { where: "Supermarket", tip: "International aisle bags." },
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
      "turmeric": { where: "Supermarket", tip: "Standard haldi powder available everywhere." },
      "cumin": { where: "Supermarket", tip: "Standard jeera available everywhere." },
      "coriander": { where: "Supermarket", tip: "Standard dhania powder available everywhere." },
      "kasuri methi": { where: "Supermarket", tip: "Standard pantry staple (MDH / Everest)." },
      "paneer": { where: "Supermarket", tip: "Local dairy or instant delivery apps." },
      "basmati rice": { where: "Supermarket", tip: "Available at any kirana or supermarket." },
    },
  },
};

export interface RegionalAmazonConfig {
  countryCode: string;
  countryName: string;
  domain: string;
  tag: string;
}

export const REGIONAL_AMAZON: Record<string, RegionalAmazonConfig> = {
  US: { countryCode: "US", countryName: "United States", domain: "www.amazon.com", tag: "YOUR-US-TAG-20" },
  UK: { countryCode: "UK", countryName: "United Kingdom", domain: "www.amazon.co.uk", tag: "YOUR-UK-TAG-21" },
  GB: { countryCode: "GB", countryName: "United Kingdom", domain: "www.amazon.co.uk", tag: "YOUR-UK-TAG-21" },
  NL: { countryCode: "NL", countryName: "Netherlands", domain: "www.amazon.nl", tag: "YOUR-NL-TAG-21" },
  DE: { countryCode: "DE", countryName: "Germany", domain: "www.amazon.de", tag: "YOUR-DE-TAG-21" },
  CA: { countryCode: "CA", countryName: "Canada", domain: "www.amazon.ca", tag: "YOUR-CA-TAG-20" },
  IN: { countryCode: "IN", countryName: "India", domain: "www.amazon.in", tag: "YOUR-IN-TAG-21" },
};
