import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const options = {};
for (const arg of args) {
  const [rawKey, ...rest] = arg.replace(/^--/, "").split("=");
  if (rawKey && rest.length > 0) {
    options[rawKey] = rest.join("=");
  }
}

if (Object.keys(options).length === 0) {
  console.log(`Usage:
  node scripts/set-monetization.mjs \\
    --us-tag=yourtag-20 \\
    --uk-tag=yourtag-21 \\
    --nl-tag=yourtag-21 \\
    --de-tag=yourtag-21 \\
    --ca-tag=yourtag-20 \\
    --in-tag=yourtag-21 \\
    --support-url=https://ko-fi.com/yourname \\
    --support-label="Support Free Recipes (Buy Me a Chai)" \\
    --adsense-client=ca-pub-7031964927545511 \\
    --adsense-slot=1234567890
`);
  process.exit(0);
}

const pantryFile = path.resolve("src/data/pantry.ts");
const regionalFile = path.resolve("src/data/regional-pantry.ts");
let pantry = fs.readFileSync(pantryFile, "utf8");
let regional = fs.readFileSync(regionalFile, "utf8");

if (options["us-tag"]) {
  const tag = options["us-tag"];
  pantry = pantry.replace(/defaultAmazonTag:\s*"[^"]+"/, `defaultAmazonTag: ${JSON.stringify(tag)}`);
  pantry = pantry.replace(/tag=[^"&]+/g, `tag=${tag}`);
  regional = regional.replace(/US:\s*\{[^}]*tag:\s*"[^"]+"/, (m) => m.replace(/tag:\s*"[^"]+"/, `tag: ${JSON.stringify(tag)}`));
}

const regionMap = {
  "uk-tag": ["UK", "GB"],
  "nl-tag": ["NL"],
  "de-tag": ["DE"],
  "ca-tag": ["CA"],
  "in-tag": ["IN"],
};

for (const [flag, codes] of Object.entries(regionMap)) {
  if (options[flag]) {
    const tag = options[flag];
    for (const code of codes) {
      const re = new RegExp(`(${code}:\\s*\\{[^}]*tag:\\s*)"[^"]+"`);
      regional = regional.replace(re, `$1${JSON.stringify(tag)}`);
    }
  }
}

if (options["support-url"]) {
  pantry = pantry.replace(/supportUrl:\s*"[^"]+"/, `supportUrl: ${JSON.stringify(options["support-url"])}`);
}
if (options["support-label"]) {
  pantry = pantry.replace(/supportLabel:\s*"[^"]+"/, `supportLabel: ${JSON.stringify(options["support-label"])}`);
}
if (options["adsense-client"]) {
  const client = options["adsense-client"];
  pantry = pantry.replace(/adsenseClientId:\s*"[^"]*"/, `adsenseClientId: ${JSON.stringify(client)}`);
  const pubId = client.replace(/^ca-/, "");
  fs.writeFileSync(
    path.resolve("public/ads.txt"),
    `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`,
    "utf8"
  );
  console.log("Updated public/ads.txt");
}
if (options["adsense-slot"]) {
  pantry = pantry.replace(/adsenseSlotId:\s*"[^"]*"/, `adsenseSlotId: ${JSON.stringify(options["adsense-slot"])}`);
}

fs.writeFileSync(pantryFile, pantry, "utf8");
fs.writeFileSync(regionalFile, regional, "utf8");
console.log("Monetization settings updated in src/data/pantry.ts and src/data/regional-pantry.ts");
