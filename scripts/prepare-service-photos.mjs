/**
 * Turns the service photos you made (AI-generated or your own) into the images the site uses.
 *
 * 1. Save one photo per service in scripts/data/services-photos/, named by service id:
 *      foot-ankle-surgery, complex-fractures, lower-limb-deformities,
 *      war-injuries, chronic-deformity-correction, ilizarov-techniques
 *    Any of .png .jpg .jpeg .webp .avif works, e.g. services-photos/war-injuries.png
 * 2. node scripts/prepare-service-photos.mjs
 *      → crops each to 4:3 around the centre ("attention" crop keeps the subject), resizes to
 *        1200×900 and writes scripts/data/services-images/<id>.webp (replacing the drawn icon).
 * 3. node scripts/import-services.mjs --key path/to/service-account.json --overwrite
 *
 *   --in <folder>   read photos from another folder
 *   --only <id>     process a single service
 *   --contain       fit the whole image on a 4:3 canvas instead of cropping (for wide illustrations
 *                   or diagrams on a plain background); --bg <colour> sets the canvas, default white
 * Services without a photo keep their current image. make-service-images.mjs skips any service that
 * has a photo here, so it won't overwrite them.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : undefined;
};

const dataDir = fileURLToPath(new URL("./data/", import.meta.url));
const inDir = path.resolve(arg("--in") ?? path.join(dataDir, "services-photos"));
const outDir = path.join(dataDir, "services-images");
const only = arg("--only");
const contain = args.includes("--contain");
const background = arg("--bg") ?? "#ffffff";
const EXT = [".png", ".jpg", ".jpeg", ".webp", ".avif"];

const services = JSON.parse(fs.readFileSync(path.join(dataDir, "services-import.json"), "utf8"));
const ids = services.map((s) => s.id).filter((id) => !only || id === only);

if (!fs.existsSync(inDir)) {
  fs.mkdirSync(inDir, { recursive: true });
  console.log(`Created ${path.relative(process.cwd(), inDir)} — put the photos there (named by service id) and run again.`);
  process.exit(0);
}
fs.mkdirSync(outDir, { recursive: true });

const files = fs.readdirSync(inDir);
const unknown = files.filter((f) => EXT.includes(path.extname(f).toLowerCase()) && !services.some((s) => path.parse(f).name === s.id));
if (unknown.length) console.warn(`Ignored (name doesn't match a service id): ${unknown.join(", ")}`);

let done = 0;
const missing = [];
for (const id of ids) {
  const file = files.find((f) => path.parse(f).name === id && EXT.includes(path.extname(f).toLowerCase()));
  if (!file) {
    missing.push(id);
    continue;
  }
  const input = path.join(inDir, file);
  const meta = await sharp(input).metadata();
  const out = path.join(outDir, `${id}.webp`);
  // --contain: cut the empty border first so the drawing fills the canvas, then pad back to 4:3.
  const source = contain
    ? await sharp(input).rotate().flatten({ background }).trim({ threshold: 12 }).extend({ top: 40, bottom: 40, left: 40, right: 40, background }).toBuffer()
    : input;
  await sharp(source)
    .rotate() // respect EXIF orientation
    .flatten({ background }) // transparent PNGs get the canvas colour, not black
    .resize(1200, 900, contain ? { fit: "contain", background } : { fit: "cover", position: sharp.strategy.attention })
    .webp({ quality: 82 })
    .toFile(out);
  const kb = Math.round(fs.statSync(out).size / 1024);
  const small = (meta.width ?? 0) < 1000 ? "  ⚠ source is small, may look soft" : "";
  console.log(`✓ ${id}: ${file} (${meta.width}×${meta.height}) → services-images/${id}.webp, ${kb} KB${small}`);
  done++;
}
console.log(`\n${done} photo(s) prepared.${missing.length ? ` No photo yet for: ${missing.join(", ")}` : ""}`);
if (done) console.log("Next: node scripts/import-services.mjs --key path/to/service-account.json --overwrite");
