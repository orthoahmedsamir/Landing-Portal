/**
 * Builds the default social-share image (Open Graph / Twitter), 1200×630, in the site's light look:
 * the navy brand logo on mint on the left, the doctor's cut-out photo on a teal arch on the right, no text
 * (works for both languages).
 *   node scripts/make-og-image.mjs
 *
 * Output: public/og-image.jpg (referenced by src/lib/seo.ts).
 */
import sharp from "sharp";

const W = 1200;
const H = 630;
const STRIP = 14;

// The hero photo shows the doctor at a podium; crop to head-and-shoulders plus the top of the podium.
const SRC = "public/images/hero/doctor.webp";
// Stop just above the podium so the AAOS lettering stays out of the share image.
const crop = { left: 50, top: 0, width: 1040, height: 940 };
const doctor = await sharp(SRC).extract(crop).resize({ height: H - STRIP - 16 }).png().toBuffer();
const doctorMeta = await sharp(doctor).metadata();
const doctorLeft = W - doctorMeta.width - 30;
const doctorTop = H - STRIP - doctorMeta.height;

// Teal arch centred behind the doctor (same idea as the home hero).
const archW = 520;
const archX = Math.round(doctorLeft + doctorMeta.width / 2 - archW / 2);
const archTop = 110;

const background = Buffer.from(
  `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FBFDFD"/>
        <stop offset="0.6" stop-color="#EEF7F7"/>
        <stop offset="1" stop-color="#E3F0EE"/>
      </linearGradient>
      <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4EA9A9"/>
        <stop offset="0.55" stop-color="#349494"/>
        <stop offset="1" stop-color="#2A7B7B"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <path d="M-40 430c120-150 330-170 420-60 70 85-40 190-130 120" stroke="#349494" stroke-opacity="0.07" stroke-width="38" fill="none" stroke-linecap="round"/>
    <path d="M${archX} ${H}V${archTop + archW / 2}a${archW / 2} ${archW / 2} 0 0 1 ${archW} 0V${H}Z" fill="url(#arch)"/>
    <rect y="${H - STRIP}" width="${W}" height="${STRIP}" fill="#349494"/>
  </svg>`,
);

const logo = await sharp("public/images/logo-dark.svg", { density: 400 }).resize({ height: 300 }).png().toBuffer();
const logoMeta = await sharp(logo).metadata();

await sharp(background)
  .composite([
    { input: logo, left: 110, top: Math.round((H - STRIP - logoMeta.height) / 2) },
    { input: doctor, left: doctorLeft, top: doctorTop },
  ])
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile("public/og-image.jpg");

console.log("wrote public/og-image.jpg");
