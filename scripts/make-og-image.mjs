/**
 * Builds the default social-share image (Open Graph / Twitter), 1200×630:
 * the white brand logo on navy on the left, the doctor's cut-out photo on the right, no text (works for both languages).
 *   node scripts/make-og-image.mjs
 *
 * Output: public/og-image.jpg (referenced by src/lib/seo.ts).
 */
import sharp from "sharp";

const W = 1200;
const H = 630;

const background = Buffer.from(
  `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1A3342"/>
        <stop offset="1" stop-color="#10232E"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <circle cx="${W - 300}" cy="${H + 40}" r="380" fill="#2A5266"/>
    <rect y="${H - 14}" width="${W}" height="14" fill="#3FA9A3"/>
  </svg>`,
);

const logo = await sharp("public/images/logo.svg", { density: 400 }).resize({ height: 340 }).png().toBuffer();
const logoMeta = await sharp(logo).metadata();

const doctor = await sharp("public/images/hero/doctor-en.png").resize({ height: H - 30 }).png().toBuffer();
const doctorMeta = await sharp(doctor).metadata();

await sharp(background)
  .composite([
    { input: logo, left: 110, top: Math.round((H - logoMeta.height) / 2) },
    { input: doctor, left: W - doctorMeta.width - 60, top: H - doctorMeta.height - 14 },
  ])
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile("public/og-image.jpg");

console.log("wrote public/og-image.jpg");
