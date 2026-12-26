/**
 * Adds the patient ratings in scripts/data/ratings-import.json to the Firestore "ratings" collection
 * (the format read by src/content/ratings.ts). Existing documents are never overwritten, so it is
 * safe to run again.
 *
 *   node scripts/import-ratings.mjs --dry-run                       check the data, write nothing
 *   node scripts/import-ratings.mjs --key path/to/service-account.json
 *
 * Writing needs admin access, because firestore.rules blocks writes from the website. Get a key in the
 * Firebase console → Project settings → Service accounts → Generate new private key. Keep it outside
 * the repo and delete it when you are done. Needs: npm i -D firebase-admin
 */
import fs from "node:fs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const keyPath = args[args.indexOf("--key") + 1];

const ratings = JSON.parse(fs.readFileSync(new URL("./data/ratings-import.json", import.meta.url), "utf8"));

// Validate before touching Firestore.
const errors = [];
const ids = new Set();
for (const r of ratings) {
  const where = `rating ${r.id}`;
  if (ids.has(r.id)) errors.push(`${where}: duplicate id`);
  ids.add(r.id);
  if (!r.patient?.ar || !r.patient?.en) errors.push(`${where}: patient needs ar and en`);
  if (!Number.isInteger(r.rate) || r.rate < 1 || r.rate > 5) errors.push(`${where}: rate must be 1–5`);
  if (Number.isNaN(Date.parse(r.date))) errors.push(`${where}: bad date`);
  if (r.comment && (!r.comment.ar || !r.comment.en)) errors.push(`${where}: comment needs ar and en`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${ratings.length} ratings OK (${ratings.filter((r) => r.comment).length} with comments).`);
if (dryRun) process.exit(0);

if (!keyPath || keyPath.startsWith("--")) {
  console.error("Pass --key path/to/service-account.json (or --dry-run).");
  process.exit(1);
}
if (!fs.existsSync(keyPath)) {
  console.error(
    `Key file not found: ${keyPath}\n` +
      "Generate one in the Firebase console → Project settings → Service accounts → Generate new private key,\n" +
      "then pass the path of the downloaded file, e.g. --key \"C:/Users/<you>/Downloads/<project>-firebase-adminsdk-xxxxx.json\"",
  );
  process.exit(1);
}

const { initializeApp, cert } = await import("firebase-admin/app");
const { getFirestore, Timestamp } = await import("firebase-admin/firestore");
initializeApp({ credential: cert(JSON.parse(fs.readFileSync(keyPath, "utf8"))) });
const db = getFirestore();

let added = 0;
let skipped = 0;
for (const { id, date, ...fields } of ratings) {
  try {
    await db.collection("ratings").doc(id).create({ ...fields, date: Timestamp.fromDate(new Date(date)) });
    added++;
  } catch (err) {
    if (err.code === 6 /* ALREADY_EXISTS */) skipped++;
    else throw err;
  }
}
console.log(`Added ${added}, skipped ${skipped} that already existed.`);
