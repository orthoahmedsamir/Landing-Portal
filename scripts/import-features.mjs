/**
 * Creates Firestore content/feature — the "Why Dr. Ahmed Samir Bashandy" cards
 * (the format read by src/content/features.ts):
 *   items  array of { title { ar, en }, brief { ar, en } }   one entry per card, in display order
 * The text comes from whyUs.items in messages/ar.json and messages/en.json.
 *
 *   node scripts/import-features.mjs --dry-run                 print the document, write nothing
 *   node scripts/import-features.mjs --key path/to/service-account.json
 *   ... --overwrite        replace the document if it already exists (default: leave it alone)
 *
 * Needs admin access because firestore.rules blocks writes from the website. Get a key in the
 * Firebase console → Project settings → Service accounts → Generate new private key.
 */
import fs from "node:fs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const arg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : undefined;
};
const dryRun = flag("--dry-run");
const overwrite = flag("--overwrite");
const keyPath = arg("--key");

const messages = (locale) => JSON.parse(fs.readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"));
const ar = messages("ar").whyUs.items;
const en = messages("en").whyUs.items;

// Same order as the cards on the site.
const order = ["expertise", "technology", "care", "personal"];
const items = order.map((key) => {
  if (!ar[key] || !en[key]) throw new Error(`whyUs.items.${key} is missing in messages/ar.json or messages/en.json`);
  return {
    title: { ar: ar[key].title, en: en[key].title },
    brief: { ar: ar[key].text, en: en[key].text },
  };
});

console.log(JSON.stringify({ items }, null, 2));
console.log(`${items.length} features OK.`);
if (dryRun) process.exit(0);

if (!keyPath || !fs.existsSync(keyPath)) {
  console.error("Pass --key path/to/service-account.json (or --dry-run).");
  process.exit(1);
}

const { initializeApp, cert } = await import("firebase-admin/app");
const { getFirestore } = await import("firebase-admin/firestore");
initializeApp({ credential: cert(JSON.parse(fs.readFileSync(keyPath, "utf8"))) });

const ref = getFirestore().collection("content").doc("feature");
if ((await ref.get()).exists && !overwrite) {
  console.log("content/feature already exists — left unchanged (pass --overwrite to replace it).");
  process.exit(0);
}
await ref.set({ items });
console.log("Wrote content/feature.");
