/**
 * Draws the cover image for each service (dark teal "glass" panel with a glowing line icon, matching
 * the clinic's social-media style) and writes scripts/data/services-images/<id>.webp.
 * Upload them with scripts/import-services.mjs.
 *
 *   node scripts/make-service-images.mjs
 *
 * Icons are drawn on a 200×200 grid. To add a service, add an entry to ICONS with the same id
 * as in scripts/data/services-import.json.
 */
import fs from "node:fs";
import sharp from "sharp";

const OUT = new URL("./data/services-images/", import.meta.url);
const W = 1200;
const H = 900;

const ICONS = {
  // Lower leg and foot in profile, ankle joint highlighted.
  "foot-ankle-surgery": `
    <path d="M78 18 V104 Q78 122 92 130 L148 146 Q172 152 172 166 Q172 178 156 178 H58 Q42 178 42 162 L46 120 V18"/>
    <path d="M118 178 V170 M136 178 V168 M152 178 V166" opacity=".7"/>
    <circle cx="62" cy="124" r="14" class="accent"/>
    <path d="M62 104 V92 M62 156 V144 M42 124 H30" class="accent" opacity=".8"/>`,

  // A bone snapped in two with loose fragments.
  "complex-fractures": `
    <path d="M30 170 a14 14 0 1 1 10 -24 L84 102 L92 112 L98 100 L48 154 a14 14 0 1 1 -18 16 Z"/>
    <path d="M170 30 a14 14 0 1 1 -10 24 L116 98 L108 88 L102 100 L152 46 a14 14 0 1 1 18 -16 Z"/>
    <path d="M94 86 l8 -6 l4 8 Z M110 118 l8 2 l-4 8 Z" class="accent"/>
    <path d="M78 76 l-12 -12 M122 124 l12 12 M70 98 h-14 M130 102 h14" class="accent" opacity=".8"/>`,

  // Bowed legs with the straight alignment line they should follow.
  "lower-limb-deformities": `
    <path d="M70 20 Q40 100 66 180 M92 20 Q70 100 86 180"/>
    <path d="M130 20 Q160 100 134 180 M108 20 Q130 100 114 180"/>
    <path d="M60 180 H92 M108 180 H140" />
    <path d="M78 14 V186 M122 14 V186" class="accent" stroke-dasharray="6 8"/>`,

  // Combat helmet with a medical cross, above a boot sole line.
  "war-injuries": `
    <path d="M36 110 Q36 46 100 42 Q164 46 164 110 Z"/>
    <path d="M26 110 H174 V124 H26 Z"/>
    <path d="M62 124 Q70 150 100 150 Q130 150 138 124" opacity=".7"/>
    <path d="M92 66 h16 v14 h14 v16 h-14 v14 h-16 v-14 h-14 v-16 h14 Z" class="accent"/>
    <path d="M40 176 H160" opacity=".6"/>`,

  // Knee joint (femur + tibia ends) with correction arrows on both sides.
  "chronic-deformity-correction": `
    <path d="M78 16 V76 Q64 82 66 96 Q70 106 86 104 H114 Q130 106 134 96 Q136 82 122 76 V16"/>
    <path d="M80 184 V128 Q66 124 68 114 H132 Q134 124 120 128 V184"/>
    <path d="M40 64 A64 64 0 0 0 40 136 M34 128 l6 10 l10 -6" class="accent"/>
    <path d="M160 136 A64 64 0 0 0 160 64 M166 72 l-6 -10 l-10 6" class="accent"/>`,

  // Ilizarov frame: bone through two rings joined by threaded rods, with tensioned wires.
  "ilizarov-techniques": `
    <path d="M88 10 V190 M112 10 V190"/>
    <ellipse cx="100" cy="56" rx="70" ry="18"/>
    <ellipse cx="100" cy="144" rx="70" ry="18"/>
    <path d="M38 62 V138 M162 62 V138 M70 72 V160 M130 72 V160" class="accent"/>
    <path d="M30 52 L170 60 M30 140 L170 148" opacity=".7"/>
    <path d="M94 96 h12 M94 104 h12" class="accent" opacity=".8"/>`,
};

function svg(icon) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0d1f29"/>
      <stop offset=".55" stop-color="#143340"/>
      <stop offset="1" stop-color="#1d4a52"/>
    </linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#4ea9a9" stop-opacity=".45"/>
      <stop offset="1" stop-color="#4ea9a9" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".10"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity=".02"/>
    </linearGradient>
    <filter id="neon" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0 H0 V48" fill="none" stroke="#7cc2c2" stroke-opacity=".06" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <circle cx="${W / 2}" cy="${H / 2}" r="420" fill="url(#glow)"/>
  <circle cx="1040" cy="120" r="180" fill="#349494" opacity=".10"/>
  <circle cx="140" cy="800" r="220" fill="#349494" opacity=".08"/>
  <path d="M-40 700 Q300 560 620 690 T1260 640" fill="none" stroke="#7cc2c2" stroke-opacity=".10" stroke-width="2"/>
  <path d="M-40 230 Q360 120 700 230 T1260 180" fill="none" stroke="#7cc2c2" stroke-opacity=".08" stroke-width="2"/>
  <rect x="330" y="180" width="540" height="540" rx="96" fill="url(#glass)" stroke="#7cc2c2" stroke-opacity=".55" stroke-width="3"/>
  <rect x="330" y="180" width="540" height="540" rx="96" fill="none" stroke="#afdada" stroke-opacity=".25" stroke-width="12" filter="url(#neon)"/>
  <g transform="translate(400 250) scale(2)" fill="none" stroke="#e6f6f6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#neon)">
    <style>.accent { stroke: #5fd0c8; }</style>
    ${icon}
  </g>
</svg>`;
}

// Services with a real photo in services-photos/ are handled by prepare-service-photos.mjs.
const PHOTOS = new URL("./data/services-photos/", import.meta.url);
const hasPhoto = (id) =>
  fs.existsSync(PHOTOS) && fs.readdirSync(PHOTOS).some((f) => f.replace(/\.[^.]+$/, "") === id);

fs.mkdirSync(OUT, { recursive: true });
for (const [id, icon] of Object.entries(ICONS)) {
  if (hasPhoto(id)) {
    console.log(`skipped ${id} (has a photo in services-photos/)`);
    continue;
  }
  const file = new URL(`./${id}.webp`, OUT);
  await sharp(Buffer.from(svg(icon))).webp({ quality: 86 }).toFile(file.pathname.replace(/^\/(\w:)/, "$1"));
  console.log(`wrote scripts/data/services-images/${id}.webp`);
}
