/**
 * Pulls the clinic's Facebook page posts (photos, reels, text) into scripts/data/blogs-import.json and
 * downloads their images into scripts/data/blogs-images/. Then run scripts/import-blogs.mjs to upload
 * them to Firestore "blogs".
 *
 *   node scripts/fetch-facebook-posts.mjs --token <PAGE_ACCESS_TOKEN>
 *   node scripts/fetch-facebook-posts.mjs --token <...> --limit 30 --page 61575507786940
 *
 * Why the Graph API and not HTML scraping: Facebook shows a login wall to logged-out visitors and
 * blocks automated browsing, so scraping the page breaks constantly. The Graph API is the supported way.
 *
 * Getting a Page access token (you must be an admin of the page):
 *   1. https://developers.facebook.com/apps → create an app (type "Business") if you don't have one.
 *   2. https://developers.facebook.com/tools/explorer → pick the app → "Get Page Access Token",
 *      grant pages_read_engagement + pages_show_list → choose the page in "User or Page".
 *   3. Copy the token. It's short-lived (~1 hour), which is fine for a one-off run. Never commit it.
 *
 * Re-running is safe: posts already in blogs-import.json keep their edited title/content (e.g. your
 * English translations); only new posts are added and their images downloaded.
 *
 * Facebook posts are usually written in one language. The script fills the language it detects and
 * leaves the other one empty ("") — fill it in before importing (import-blogs.mjs refuses empty ones
 * unless you pass --allow-missing-translation, in which case the site shows the other language).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const GRAPH = "https://graph.facebook.com/v23.0";
const DATA_DIR = new URL("./data/", import.meta.url);
const OUT_FILE = new URL("./blogs-import.json", DATA_DIR);
const IMG_DIR = new URL("./blogs-images/", DATA_DIR);

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const token = arg("--token", process.env.FB_PAGE_TOKEN);
const pageId = arg("--page", "61575507786940");
const limit = Number(arg("--limit", "50"));
const maxImages = Number(arg("--max-images", "10"));

if (!token) {
  console.error("Pass --token <PAGE_ACCESS_TOKEN> (or set FB_PAGE_TOKEN). See the comment at the top of this file.");
  process.exit(1);
}

async function graph(url) {
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(`Graph API: ${body.error?.message ?? res.statusText}`);
  return body;
}

// ── 1. Posts (the "posts" edge covers photo posts, albums and reels) ───────────────────────────────
const media = "media{image{src,width,height}}";
const fields = [
  "id",
  "message",
  "created_time",
  "permalink_url",
  "full_picture",
  `attachments{type,media_type,url,${media},subattachments.limit(${maxImages}){type,url,${media}}}`,
].join(",");

const posts = [];
let next = `${GRAPH}/${pageId}/posts?fields=${encodeURIComponent(fields)}&limit=25&access_token=${encodeURIComponent(token)}`;
while (next && posts.length < limit) {
  const page = await graph(next);
  posts.push(...page.data);
  next = page.paging?.next;
}
posts.length = Math.min(posts.length, limit);
console.log(`Fetched ${posts.length} posts from page ${pageId}.`);

// ── 2. Turn each post into a blog entry ─────────────────────────────────────────────────────────────
const ARABIC = /[؀-ۿ]/;

/** First non-empty line → title (trimmed to ~90 chars); the whole message → content. */
function splitMessage(message) {
  const text = (message ?? "").replace(/\r/g, "").trim();
  const firstLine = text.split("\n").find((l) => l.trim()) ?? "";
  let title = firstLine.replace(/#\S+/g, "").trim(); // drop hashtags from the title
  if (title.length > 90) title = `${title.slice(0, 87).replace(/\s+\S*$/, "")}…`;
  return { title, content: text };
}

function imageUrls(post) {
  const urls = [];
  for (const a of post.attachments?.data ?? []) {
    const subs = a.subattachments?.data ?? [];
    for (const s of subs.length ? subs : [a]) if (s.media?.image?.src) urls.push(s.media.image.src);
  }
  if (urls.length === 0 && post.full_picture) urls.push(post.full_picture);
  return [...new Set(urls)].slice(0, maxImages);
}

const existing = fs.existsSync(OUT_FILE) ? JSON.parse(fs.readFileSync(OUT_FILE, "utf8")) : [];
const byId = new Map(existing.map((b) => [b.id, b]));
fs.mkdirSync(IMG_DIR, { recursive: true });

let added = 0;
let skippedNoImage = 0;
for (const post of posts) {
  // Firestore ids can't contain "/" — Graph ids look like "<pageId>_<postId>", which is fine.
  const id = post.id;
  if (byId.has(id)) continue;

  const urls = imageUrls(post);
  if (urls.length === 0) {
    skippedNoImage++;
    continue;
  }

  // Facebook CDN links expire after a few days, so download the files now.
  const images = [];
  for (const [n, url] of urls.entries()) {
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`  ${id}: image ${n + 1} failed (${res.status}), skipped`);
      continue;
    }
    const ext = (res.headers.get("content-type") ?? "").includes("png") ? "png" : "jpg";
    const file = new URL(`./${id}-${n + 1}.${ext}`, IMG_DIR);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    images.push(path.posix.join("blogs-images", `${id}-${n + 1}.${ext}`));
  }
  if (images.length === 0) {
    skippedNoImage++;
    continue;
  }

  const { title, content } = splitMessage(post.message);
  const lang = ARABIC.test(post.message ?? "") ? "ar" : "en";
  const other = lang === "ar" ? "en" : "ar";
  const isVideo = (post.attachments?.data ?? []).some((a) => /video|reel/i.test(`${a.type} ${a.media_type}`));
  byId.set(id, {
    id,
    type: isVideo ? "video" : "content",
    facebookUrl: post.permalink_url ?? `https://www.facebook.com/${id}`,
    date: post.created_time,
    title: { [lang]: title, [other]: "" },
    content: { [lang]: content, [other]: "" },
    images,
  });
  added++;
  console.log(`  + ${id} (${images.length} image${images.length > 1 ? "s" : ""}) ${title.slice(0, 50)}`);
}

const all = [...byId.values()].sort((a, b) => b.date.localeCompare(a.date));
fs.writeFileSync(OUT_FILE, `${JSON.stringify(all, null, 2)}\n`);
console.log(
  `Added ${added} new, kept ${existing.length} existing, skipped ${skippedNoImage} without images.\n` +
    `Wrote ${path.relative(process.cwd(), fileURLToPath(OUT_FILE))}. ` +
    "Fill in the empty translations, then: node scripts/import-blogs.mjs --dry-run",
);
