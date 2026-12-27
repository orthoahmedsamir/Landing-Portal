/**
 * Uploads scripts/data/blogs-import.json (made by fetch-facebook-posts.mjs) to Firestore "blogs".
 * Images go to Firebase Storage under blogs/<id>/, and each document gets:
 *   type         "video" | "content"   video posts show the cover with a play button linking to Facebook
 *   title        { ar, en }
 *   content      { ar, en }
 *   images       string[]    Firebase Storage download URLs (first one = card cover)
 *   facebookUrl  string      link to the original post (the site's cards open it)
 *   date         timestamp   when it was posted on Facebook
 * The document id is the Facebook post id.
 *
 *   node scripts/import-blogs.mjs --dry-run                     check the data, write nothing
 *   node scripts/import-blogs.mjs --key path/to/service-account.json
 *   ... --overwrite                     replace documents that already exist (default: skip them)
 *   ... --allow-missing-translation     accept posts with only one language filled in
 *   ... --bucket <name>                 Storage bucket (default: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET in .env.local)
 *
 * Writing needs admin access, because firestore.rules blocks writes from the website. Get a key in the
 * Firebase console → Project settings → Service accounts → Generate new private key. Keep it outside
 * the repo and delete it when you are done.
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
const allowMissing = flag("--allow-missing-translation");
const keyPath = arg("--key");

const DATA_DIR = new URL("./data/", import.meta.url);
const dataFile = new URL("./blogs-import.json", DATA_DIR);
if (!fs.existsSync(dataFile)) {
  console.error("scripts/data/blogs-import.json not found — run scripts/fetch-facebook-posts.mjs first.");
  process.exit(1);
}
const blogs = JSON.parse(fs.readFileSync(dataFile, "utf8"));

// ── Validate before touching Firebase ──────────────────────────────────────────────────────────────
const errors = [];
const warnings = [];
const ids = new Set();
for (const b of blogs) {
  const where = `blog ${b.id}`;
  if (!b.id || /\//.test(b.id)) errors.push(`${where}: id missing or contains "/"`);
  if (ids.has(b.id)) errors.push(`${where}: duplicate id`);
  ids.add(b.id);
  for (const field of ["title", "content"]) {
    const v = b[field] ?? {};
    if (!v.ar?.trim() && !v.en?.trim()) errors.push(`${where}: ${field} is empty in both languages`);
    else if (!v.ar?.trim() || !v.en?.trim()) {
      (allowMissing ? warnings : errors).push(`${where}: ${field}.${v.ar?.trim() ? "en" : "ar"} is empty`);
    }
  }
  if (!["video", "content"].includes(b.type)) errors.push(`${where}: type must be "video" or "content"`);
  if (b.type === "video" && !b.facebookUrl) errors.push(`${where}: video posts need a facebookUrl`);
  if (!Array.isArray(b.images) || b.images.length === 0) errors.push(`${where}: no images`);
  for (const img of b.images ?? []) {
    if (!/^https:\/\//.test(img) && !fs.existsSync(new URL(img, DATA_DIR))) errors.push(`${where}: image not found: ${img}`);
  }
  if (Number.isNaN(Date.parse(b.date))) errors.push(`${where}: bad date`);
  if (b.facebookUrl && !/^https:\/\/(www\.|m\.)?facebook\.com\//.test(b.facebookUrl)) {
    errors.push(`${where}: facebookUrl must be a facebook.com link`);
  }
}
if (warnings.length) console.warn(`Warnings (site falls back to the other language):\n  ${warnings.join("\n  ")}`);
if (errors.length) {
  console.error(`${errors.join("\n")}\n\n${errors.length} problem(s). Fix scripts/data/blogs-import.json and retry.`);
  process.exit(1);
}
console.log(`${blogs.length} blogs OK (${blogs.reduce((n, b) => n + b.images.length, 0)} images).`);
if (dryRun) process.exit(0);

if (!keyPath) {
  console.error("Pass --key path/to/service-account.json (or --dry-run).");
  process.exit(1);
}
if (!fs.existsSync(keyPath)) {
  console.error(
    `Key file not found: ${keyPath}\n` +
      "Generate one in the Firebase console → Project settings → Service accounts → Generate new private key.",
  );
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
const { getFirestore, Timestamp } = await import("firebase-admin/firestore");
const { getStorage } = await import("firebase-admin/storage");
initializeApp({ credential: cert(JSON.parse(fs.readFileSync(keyPath, "utf8"))), storageBucket: bucketName });
const db = getFirestore();
const bucket = getStorage().bucket();

/** Uploads a local file and returns a public download URL (same format as console uploads). */
async function upload(localPath, dest) {
  const token = randomUUID();
  await bucket.upload(fileURLToPath(new URL(localPath, DATA_DIR)), {
    destination: dest,
    metadata: {
      cacheControl: "public, max-age=31536000",
      metadata: { firebaseStorageDownloadTokens: token },
    },
  });
  return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(dest)}?alt=media&token=${token}`;
}

let added = 0;
let replaced = 0;
let skipped = 0;
for (const b of blogs) {
  const ref = db.collection("blogs").doc(b.id);
  const exists = (await ref.get()).exists;
  if (exists && !overwrite) {
    skipped++;
    continue;
  }

  const images = [];
  for (const [n, img] of b.images.entries()) {
    if (/^https:\/\//.test(img)) images.push(img);
    else images.push(await upload(img, `blogs/${b.id}/${n + 1}${img.slice(img.lastIndexOf("."))}`));
  }

  const text = (v) => ({ ar: v.ar?.trim() || v.en.trim(), en: v.en?.trim() || v.ar.trim() });
  await ref.set({
    type: b.type,
    title: text(b.title),
    content: text(b.content),
    images,
    facebookUrl: b.facebookUrl ?? null,
    date: Timestamp.fromDate(new Date(b.date)),
  });
  exists ? replaced++ : added++;
  console.log(`  ${exists ? "~" : "+"} ${b.id} (${images.length} images)`);
}
console.log(`Added ${added}, replaced ${replaced}, skipped ${skipped} that already existed.`);
