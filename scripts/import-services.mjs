/**
 * Uploads scripts/data/services-import.json to Firestore "services" (the format read by
 * src/content/services-firestore.ts). Images go to Firebase Storage under services/<id>.<ext>.
 * Each document (id = the service slug, used in /services/<id>):
 *   title   { ar, en }
 *   brief   { ar, en }   short description: card text and the opening of the service page
 *   image   string       Firebase Storage download URL
 *   order   number       position in the list
 *
 *   node scripts/make-service-images.mjs                       (re)draw the images first
 *   node scripts/import-services.mjs --dry-run                 check the data, write nothing
 *   node scripts/import-services.mjs --key path/to/service-account.json
 *   ... --overwrite        replace documents that already exist (default: skip them)
 *   ... --bucket <name>    Storage bucket (default: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET in .env.local)
 *
 * Needs admin access because firestore.rules blocks writes from the website. Get a key in the
 * Firebase console → Project settings → Service accounts → Generate new private key.
 */
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const arg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : undefined;
};
const dryRun = flag("--dry-run");
const overwrite = flag("--overwrite");
const keyPath = arg("--key");

const DATA_DIR = new URL("./data/", import.meta.url);
const services = JSON.parse(fs.readFileSync(new URL("./services-import.json", DATA_DIR), "utf8"));

const errors = [];
const ids = new Set();
for (const s of services) {
  const where = `service ${s.id}`;
  if (!/^[a-z0-9-]+$/.test(s.id ?? "")) errors.push(`${where}: id must be lower-case letters, digits and dashes`);
  if (ids.has(s.id)) errors.push(`${where}: duplicate id`);
  ids.add(s.id);
  for (const field of ["title", "brief"]) {
    if (!s[field]?.ar?.trim() || !s[field]?.en?.trim()) errors.push(`${where}: ${field} needs ar and en`);
  }
  if (!Number.isFinite(s.order)) errors.push(`${where}: order must be a number`);
  if (!s.image) errors.push(`${where}: image missing`);
  else if (!/^https:\/\//.test(s.image) && !fs.existsSync(new URL(s.image, DATA_DIR))) {
    errors.push(`${where}: image not found: ${s.image} (run node scripts/make-service-images.mjs)`);
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${services.length} services OK.`);
if (dryRun) process.exit(0);

if (!keyPath || !fs.existsSync(keyPath)) {
  console.error("Pass --key path/to/service-account.json (or --dry-run).");
  process.exit(1);
}

function bucketFromEnv() {
  const envFile = fileURLToPath(new URL("../.env.local", import.meta.url));
  if (!fs.existsSync(envFile)) return undefined;
  const line = fs.readFileSync(envFile, "utf8").match(/^NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=(.*)$/m);
  return line?.[1].trim().replace(/^["']|["']$/g, "") || undefined;
}
const bucketName = arg("--bucket") ?? bucketFromEnv();
if (!bucketName) {
  console.error("No Storage bucket: pass --bucket <name> or set NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET in .env.local.");
  process.exit(1);
}

const { initializeApp, cert } = await import("firebase-admin/app");
const { getFirestore } = await import("firebase-admin/firestore");
const { getStorage } = await import("firebase-admin/storage");
initializeApp({ credential: cert(JSON.parse(fs.readFileSync(keyPath, "utf8"))), storageBucket: bucketName });
const db = getFirestore();
const bucket = getStorage().bucket();

async function upload(localPath, dest) {
  const token = randomUUID();
  await bucket.upload(fileURLToPath(new URL(localPath, DATA_DIR)), {
    destination: dest,
    metadata: { cacheControl: "public, max-age=31536000", metadata: { firebaseStorageDownloadTokens: token } },
  });
  return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(dest)}?alt=media&token=${token}`;
}

let added = 0;
let replaced = 0;
let skipped = 0;
for (const s of services) {
  const ref = db.collection("services").doc(s.id);
  const exists = (await ref.get()).exists;
  if (exists && !overwrite) {
    skipped++;
    continue;
  }
  const image = /^https:\/\//.test(s.image)
    ? s.image
    : await upload(s.image, `services/${s.id}${s.image.slice(s.image.lastIndexOf("."))}`);
  await ref.set({
    title: { ar: s.title.ar.trim(), en: s.title.en.trim() },
    brief: { ar: s.brief.ar.trim(), en: s.brief.en.trim() },
    image,
    order: s.order,
  });
  exists ? replaced++ : added++;
  console.log(`  ${exists ? "~" : "+"} ${s.id}`);
}
console.log(`Added ${added}, replaced ${replaced}, skipped ${skipped} that already existed.`);
