/**
 * Builds the site icons from the Figma logo (public/images/logo.svg):
 * the white/teal foot "A" mark centred on a navy rounded square.
 *   node scripts/make-favicons.mjs
 *
 * Outputs (Next.js app-router metadata file conventions, picked up automatically):
 *   src/app/icon.svg          – modern browsers (crisp at any size)
 *   src/app/favicon.ico       – 16/32/48 px fallback
 *   src/app/apple-icon.png    – 180 px, iOS home screen
 *   public/icons/icon-192.png, icon-512.png, icon-maskable-512.png – web app manifest
 */
import fs from "node:fs";
import sharp from "sharp";

const NAVY = "#1A3342";
const logo = fs.readFileSync("public/images/logo.svg", "utf8");
const inner = logo.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

// The mark occupies x 40–142, y 0–113 of the 164×142 logo (Figma Group 10-6568); the name sits below it.
const MARK = { x: 40, y: 0, w: 102, h: 113 };

/** @param {number} padding fraction of the canvas left empty around the mark */
function iconSvg({ size = 512, padding = 0.18, radius = 0.22 } = {}) {
  const box = size * (1 - padding * 2);
  const s = Math.min(box / MARK.w, box / MARK.h);
  const tx = (size - MARK.w * s) / 2 - MARK.x * s;
  const ty = (size - MARK.h * s) / 2 - MARK.y * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs><clipPath id="mark"><rect x="${MARK.x}" y="${MARK.y}" width="${MARK.w}" height="${MARK.h}"/></clipPath></defs>
  <rect width="${size}" height="${size}" rx="${size * radius}" fill="${NAVY}"/>
  <g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})" clip-path="url(#mark)">${inner}</g>
</svg>`;
}

const png = (svg, px) => sharp(Buffer.from(svg), { density: 300 }).resize(px, px).png().toBuffer();

/** Minimal ICO writer: PNG-compressed entries (supported by all current browsers). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  const dir = Buffer.alloc(16 * images.length);
  let offset = 6 + dir.length;
  images.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2); // palette
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4); // colour planes
    dir.writeUInt16LE(32, o + 6); // bits per pixel
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...images.map((im) => im.data)]);
}

// Small sizes get less padding so the thin lines stay readable.
const small = iconSvg({ padding: 0.1, radius: 0.2 });
const regular = iconSvg();
const maskable = iconSvg({ padding: 0.26, radius: 0 }); // full-bleed square, safe zone for Android masks

fs.writeFileSync("src/app/icon.svg", regular);
fs.writeFileSync(
  "src/app/favicon.ico",
  ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(small, size) })))),
);
fs.writeFileSync("src/app/apple-icon.png", await png(iconSvg({ padding: 0.16, radius: 0 }), 180));
fs.mkdirSync("public/icons", { recursive: true });
fs.writeFileSync("public/icons/icon-192.png", await png(regular, 192));
fs.writeFileSync("public/icons/icon-512.png", await png(regular, 512));
fs.writeFileSync("public/icons/icon-maskable-512.png", await png(maskable, 512));

// Preview sheet for a quick visual check (not shipped).
fs.mkdirSync("design-assets", { recursive: true });
const sizes = [16, 32, 48, 180, 192];
const tiles = await Promise.all(sizes.map((s) => png(s <= 48 ? small : regular, s)));
await sharp({ create: { width: 520, height: 210, channels: 4, background: "#ffffff" } })
  .composite(tiles.map((t, i) => ({ input: t, left: [10, 40, 90, 150, 320][i], top: 10 })))
  .png()
  .toFile("design-assets/preview-favicons.png");

console.log("icon.svg, favicon.ico (16/32/48), apple-icon.png, public/icons/* written");
