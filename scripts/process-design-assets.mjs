/**
 * Turns the raw Figma exports (design-assets/raw, extracted with svg-inventory) into web-ready
 * files in public/images. Re-run after a new export:  node scripts/process-design-assets.mjs
 *
 * Mapping comes from each image's position in the Figma frames (Home 3-3805, About 98-162,
 * Service details 103-3466).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const RAW = "design-assets/raw";
const OUT = "public/images";

// [source (relative to RAW), output (relative to OUT), max width, kind]
const assets = [
  // Why-us icons (Home, x=1212 → 453, right to left)
  ["home-images/image31_3_3805.png", "icons/why-expertise.webp", 160, "icon"],
  ["home-images/image33_3_3805.png", "icons/why-technology.webp", 160, "icon"],
  ["home-images/image32_3_3805.png", "icons/why-care.webp", 160, "icon"],
  ["home-images/image34_3_3805.png", "icons/why-personal.webp", 160, "icon"],
  // About highlights
  ["home-images/image6_3_3805.png", "icons/highlight-rehab.webp", 112, "icon"],
  ["home-images/image7_3_3805.png", "icons/highlight-normal-life.webp", 112, "icon"],
  // Recovery methods
  ["home-images/image17_3_3805.png", "icons/recovery-physio.webp", 140, "icon"],
  ["home-images/image19_3_3805.png", "icons/recovery-medication.webp", 140, "icon"],
  ["home-images/image16_3_3805.png", "icons/recovery-rest.webp", 140, "icon"],
  ["home-images/image18_3_3805.png", "icons/recovery-surgery.webp", 140, "icon"],
  // Help CTA, clinics, buttons
  ["home-images/image26_3_3805.png", "icons/help-form.webp", 140, "icon"],
  ["home-images/image27_3_3805.png", "icons/help-phone.webp", 140, "icon"],
  ["home-images/image8_3_3805.png", "icons/location-pin.webp", 96, "icon"],
  ["home-images/image9_3_3805.png", "icons/arrow-turn.webp", 64, "icon"],
  ["home-images/image28_3_3805.png", "icons/phone.webp", 96, "icon"],
  ["home-images/image36_3_3805.png", "icons/whatsapp.webp", 96, "icon"],

  // Photos — Home
  ["home-images/image5_3_3805.jpg", "about/about-home.webp", 1200, "photo"],
  ["home-images/image12_3_3805.jpg", "services/general-orthopedic-surgery.webp", 900, "photo"],
  ["home-images/image10_3_3805.png", "services/foot-and-ankle-surgery.webp", 900, "photo"],
  ["home-images/image11_3_3805.jpg", "services/sports-injuries.webp", 900, "photo"],
  ["home-images/image0_3_3805.png", "recovery/doctor.webp", 900, "cutout"],
  ["home-images/image22_3_3805.jpg", "conferences/middle-east-foot-ankle.webp", 1000, "photo"],
  ["home-images/image21_3_3805.png", "conferences/european-orthopedics.webp", 1000, "photo"],
  ["home-images/image20_3_3805.png", "conferences/international-orthopedics.webp", 1000, "photo"],
  ["home-images/image25_3_3805.png", "testimonials/t1.webp", 800, "photo"],
  ["home-images/image24_3_3805.jpg", "testimonials/t2.webp", 800, "photo"],
  ["home-images/image23_3_3805.png", "testimonials/t3.webp", 800, "photo"],
  ["home-images/image13_3_3805.jpg", "articles/preventing-knee-injuries.webp", 1400, "photo"],
  ["home-images/image14_3_3805.png", "articles/heel-and-foot-pain.webp", 1400, "photo"],
  ["home-images/image15_3_3805.jpg", "articles/when-do-you-need-ankle-surgery.webp", 1400, "photo"],
  ["home-images/image30_3_3805.png", "textures/paper.webp", 1400, "texture"],

  // Photos — About
  ["about-images/image26_98_162.jpg", "about/about-page-primary.webp", 1400, "photo"],
  ["about-images/image12_98_162.jpg", "about/about-page-secondary.webp", 1200, "photo"],
  ["about-images/image21_98_162.jpg", "about/doctor-banner.webp", 1000, "photo"],
  ["about-images/image15_98_162.png", "about/video-poster.webp", 720, "photo"],

  // Photos — Service details
  ["service-images/image3_103_3466.jpg", "services/detail-secondary.webp", 1200, "photo"],
];

const quality = { icon: 90, photo: 78, cutout: 82, texture: 70 };

let total = 0;
for (const [src, out, width, kind] of assets) {
  const from = path.join(RAW, src);
  const to = path.join(OUT, out);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const info = await sharp(from)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: quality[kind], alphaQuality: 90, effort: 5 })
    .toFile(to);
  total += info.size;
  console.log(`${out.padEnd(48)} ${String(info.width).padStart(4)}x${String(info.height).padEnd(4)} ${Math.round(info.size / 1024)}KB`);
}
console.log(`\n${assets.length} files, ${Math.round(total / 1024)}KB total`);

// Logo: full (white, for dark backgrounds) + mark-only crops (white and navy).
const logo = fs.readFileSync(path.join(RAW, "logo-full.svg"), "utf8");
fs.writeFileSync(path.join(OUT, "logo.svg"), logo);
// The mark sits at x≈40.6, y=0, 100.8×112.1 inside the 164×142 logo (Figma: Group 10-6568).
const mark = logo.replace(/viewBox="[^"]*"/, 'viewBox="40 0 102 113"').replace(/width="164" height="142"/, 'width="102" height="113"');
fs.writeFileSync(path.join(OUT, "logo-mark.svg"), mark);
fs.writeFileSync(path.join(OUT, "logo-mark-dark.svg"), mark.replaceAll('fill="white"', 'fill="#1A3342"'));
console.log("logo.svg, logo-mark.svg, logo-mark-dark.svg written");
