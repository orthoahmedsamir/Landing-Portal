# PRD — Dr. Ahmed Samir Bashandy Website (Foot & Ankle Consultant)

| | |
|---|---|
| **Product** | Marketing / landing website for an orthopedic surgeon (foot & ankle) |
| **Languages / direction** | **Arabic (default, RTL)** + **English (LTR)** — see §2.5 |
| **Pages** | Home · About Us · Services (list + details) · Articles (list + details) · Contact Us |
| **Status** | Draft v1 — derived from the 9 provided design screens (desktop + mobile) |
| **Date** | 2026-12-23 |

---

## 1. Overview

### 1.1 Goal
Build a fast, responsive, bilingual (Arabic RTL / English LTR) website that presents Dr. Ahmed Samir Bashandy (orthopedic surgery lecturer, foot & ankle surgeon, Kasr Al-Ainy) and turns visitors into patients by making it easy to **call, WhatsApp, or submit a booking/contact form**.

### 1.2 Target users
- Patients (and their families) with bone, joint, foot/ankle or sports injuries, mainly in Cairo/Giza.
- English-speaking patients: expats, foreign residents, and medical tourists from the Gulf and abroad.
- Athletes looking for sports-injury treatment.
- Referring doctors / hospitals checking credentials (conferences, partners).

### 1.3 Success metrics
| Metric | Target |
|---|---|
| Contact conversions (call click + WhatsApp click + form submit) / sessions | ≥ 5% |
| Lighthouse Performance (mobile) | ≥ 90 |
| Lighthouse Accessibility / SEO | ≥ 95 |
| LCP (mobile, 4G) | < 2.5 s |
| Form submit success rate | ≥ 98% |

### 1.4 Out of scope (v1)
- Online payment, patient accounts / login, real-time appointment calendar.
- Languages beyond Arabic and English (the architecture should allow adding more later).
- Blog commenting.

---

## 2. Design system (observed)

### 2.1 Colors
| Token | Approx. value | Usage |
|---|---|---|
| `--color-primary` (teal) | `#2E9A96` | Eyebrow titles, buttons, links, active nav, icons |
| `--color-primary-dark` (navy) | `#1B2B38` | Hero bg, dark cards, footer, arrow buttons |
| `--color-surface-mint` | `#E3F0EE` | Card backgrounds, section bands |
| `--color-text` | `#1F2A33` | Headings |
| `--color-text-muted` | `#6B7A85` | Body/excerpt text |
| `--color-white` | `#FFFFFF` | Page bg, buttons on dark cards |
| `--color-whatsapp` | `#25D366` | WhatsApp FAB / CTA |

> Exact hex values to be confirmed from the source design file (Figma).

### 2.2 Typography
- Arabic geometric sans (looks like *Somar / Alexandria / IBM Plex Sans Arabic* — **confirm with designer**).
- Scale: Hero H1 ≈ 40–48px desktop / 26–28px mobile; section title ≈ 36px; card title ≈ 18px; body ≈ 14–16px.
- Numbers (phones, stats) rendered in Latin digits.

### 2.3 Visual signatures (reused everywhere)
1. **Section heading block**: small logo mark (foot "A") → teal eyebrow text → bold title → same title repeated underneath as a faded **outline "echo" text**.
2. **Notched card**: rounded card with a cut-out corner (bottom-left in RTL) holding a round navy **arrow button** (↰). Used by service, article, clinic cards.
3. **Rounded hero frame**: dark teal gradient with decorative swirl lines, 24px+ radius, inset from viewport edges.
4. **Footer notches**: footer has cut-out bottom corners holding the "تواصل معنا" button (left) and a social pill (right).
5. Pill-shaped buttons with a soft gradient and shadow.

### 2.4 Breakpoints
| Name | Width |
|---|---|
| Mobile | < 768px (design shown at ~375px) |
| Tablet | 768–1199px |
| Desktop | ≥ 1200px (container ≈ 1140–1200px) |

### 2.5 Localization (Arabic / English)

**Locales**
| Locale | Direction | Default | URL prefix |
|---|---|---|---|
| `ar` | RTL | ✔ | `/ar/...` |
| `en` | LTR | | `/en/...` |

- `/` redirects to the visitor's saved choice (cookie), otherwise to their `Accept-Language`, otherwise to `ar`.
- Every route exists in both languages: `/ar/services/[slug]` ↔ `/en/services/[slug]`. Slugs are in English and shared by both languages, so switching language keeps the visitor on the same page.

**Language switcher**
- In the header: an "EN / ع" toggle beside the phone block on desktop, and inside the mobile menu on mobile. A copy also goes in the footer.
- Switching keeps the current page and scroll-to-top, stores the choice in a `NEXT_LOCALE` cookie, and sets `<html lang dir>` to match.

**Layout mirroring**
- All layouts use CSS logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`) so the whole page mirrors automatically. No `left`/`right` in component CSS.
- Directional elements flip in LTR: arrow buttons (↰ → ↱), carousel prev/next and swipe direction, the notched-card cut-out corner, the footer corner notches, and hero image/text sides.
- Elements that do **not** flip: logos, brand marks, phone numbers, media play icons, the doctor photo.
- Floating WhatsApp/Phone buttons sit at inline-end (left in AR, right in EN).

**Typography**
- AR: the Arabic font from §2.2. EN: a matching Latin sans (e.g. the font's Latin set, or *Poppins / Inter*). **Confirm with designer.**
- English text is usually ~20–30% shorter than Arabic but longer words can break layouts; cards and buttons must handle both without fixed widths.
- The faded "echo" outline text must work with Latin letters too (stroke width tuned per font).

**Formatting**
- Numbers: Latin digits in both languages (as in the designs).
- Dates: `ar-EG` → "٢٠ مارس ٢٠٢٥" style or `20/03/2025`; `en` → "20 Mar 2025". Use `Intl.DateTimeFormat`.
- Phone numbers wrapped in `dir="ltr"` inside Arabic text so they don't scramble.

**Content**
- All UI strings (nav, buttons, labels, form errors, success messages, aria-labels) live in translation files: `messages/ar.json`, `messages/en.json`. No hard-coded text in components.
- All CMS content (services, articles, clinics, conferences, testimonials, settings) is stored per language (see §7).
- If an item has no English translation: hide it from English lists and return 404 for its English page (no mixed-language pages). Confirm this rule with the client.
- Doctor banner images that contain Arabic text need an English version (or a text-free version).

---

## 3. Global layout (all pages)

| Element | Requirements |
|---|---|
| **Header / Navbar** | Logo (inline-start) · nav links: الرئيسية، من نحن، الخدمات، المقالات، اتصل بنا / Home, About, Services, Articles, Contact (active = teal) · **language switcher (EN / ع)** · "اتصل بنا الآن" phone block with circular phone icon (inline-end, `tel:` link). Sits on top of the hero. Mobile: logo + hamburger → slide-in/drop-down menu with the language switcher inside. |
| **Floating contact buttons** | Fixed, inline-end side (left in AR, right in EN), vertically centered: WhatsApp (white circle) + Phone (teal circle). Visible on all pages and breakpoints. |
| **Contact section** (pre-footer, all pages except Contact) | Section heading "تواصل معنا / نرحب بكم في عيادتنا" + Clinics grid (§5.13) + Help CTA (§5.14). |
| **Footer** | Logo + short bio · "الروابط الاساسية" quick links · "معلومات التواصل" (2 phones, email, address) · "النشرة الاخبارية" newsletter (email + "اشتراك") · copyright "© 2025 . All rights reserved." · corner notches: "تواصل معنا" button and social pill (Facebook, Instagram, TikTok, Snapchat). |
| **Inner page hero** | See §5.2. |

---

## 4. Pages

### 4.1 Home (`/`)
Order of sections (desktop & mobile identical order):

| # | Section | Component |
|---|---|---|
| 1 | Hero: "رعاية متخصصة لعظامك لنعود بك للحركة بثقة." + subtitle + CTA + doctor photo with floating badges | `HomeHero` |
| 2 | Why choose us (4 cards, overlaps hero bottom edge): "لماذا دكتور احمد سمير بشندي" | `WhyChooseUs` |
| 3 | About: "من نحن / خبرة طبية... واهتمام إنساني" + image + 3 stats + 2 highlights + "من نحن" button | `AboutSection` (variant `home`) |
| 4 | Services: "الخدمات المقدمة / نقدم مجموعة متكاملة من الخدمات الطبية" — 3 cards + "عرض المزيد" | `ServicesSection` |
| 5 | Recovery methods: "طرق للتعافي من الإصابة" | `RecoveryMethods` |
| 6 | Conferences: "المؤتمرات الطبية / إنجازات تثبت ريادتنا في مجال جراحة العظام" — tabs + carousel | `ConferencesSection` |
| 7 | Testimonials: "اراء العملاء / تعليقات العملاء عن د/ احمد" — video cards carousel | `TestimonialsSection` |
| 8 | Partners: "موثوق بنا من قبل المستشفيات والمراكز الأكثر شهرة" | `PartnersStrip` |
| 9 | Articles: "المقالات / اكتشف أحدث المعلومات الطبية" — 3 cards + "عرض المزيد" | `ArticlesSection` |
| 10 | Contact section + Help CTA | `ClinicsSection`, `HelpCta` |
| 11 | Footer | `Footer` |

### 4.2 About Us (`/about`)
| # | Section | Component |
|---|---|---|
| 1 | Page hero: eyebrow "من نحن", title "خبرة طبية... واهتمام إنساني" | `PageHero` |
| 2 | Intro: "نضع صحة المريض على رأس أولوياتنا." + 2 overlapping images + 2 highlights + green "اتصل بنا الآن" call CTA | `AboutSection` (variant `page`) |
| 3 | Why choose us (inside mint band with swirl bg) | `WhyChooseUs` |
| 4 | Video showcase (YouTube embed inside laptop mockup) | `VideoShowcase` |
| 5 | Doctor bio dark card: banner image + title + paragraph + 3 checklist items | `DoctorBio` |
| 6 | Recovery methods | `RecoveryMethods` |
| 7 | Partners strip | `PartnersStrip` |
| 8 | Contact section + Help CTA + Footer | shared |

### 4.3 Services
**List (`/services`)**
- `PageHero`: eyebrow "الخدمات", title "نقدم مجموعة متكاملة من الخدمات الطبية".
- Grid of `ServiceCard` (3 cols desktop / 2 tablet / 1 mobile). Pagination or "load more" if > 9 items.
- Contact section + Help CTA + Footer.

**Details (`/services/[slug]`)**
- `PageHero`: eyebrow "تفاصيل الخدمة", title = service name (e.g. "جراحة العظام العامة").
- Top row: `BookingForm` "تواصل معنا لحجز الخدمة" (name, mobile, email, notes, send) + featured image. The form pre-fills the selected service.
- Rich content: intro paragraph, bullet list, secondary image beside numbered steps (التشخيص الأولي، وضع خطة العلاج، التدخل الجراحي عند الحاجة، الرعاية بعد العملية، التقييم المستمر), closing paragraphs.
- `ShareBar`.
- Contact section + Help CTA + Footer.

Seed services (from designs): جراحة العظام العامة · جراحة القدم والكاحل · علاج الإصابات الرياضية.

### 4.4 Articles
**List (`/articles`)**
- `PageHero`: eyebrow "المقالات", title "اكتشف أحدث المعلومات الطبية".
- Grid of `ArticleCard` (3/2/1 cols), pagination.
- Contact section + Help CTA + Footer.

**Details (`/articles/[slug]`)**
- `PageHero`: eyebrow "تفاصيل المقال", title = article title; featured image overlaps hero bottom.
- Meta row: publish date (calendar icon) · view count ("عدد المشاهدة").
- Rich content: intro, numbered H3 headings in teal, paragraphs, conclusion.
- `ShareBar` (Facebook, Instagram, TikTok, Snapchat, Gmail + "مشاركة" label).
- Contact section + Help CTA + Footer.

Seed articles: كيفية الوقاية من إصابات الركبة · أسباب وآليات علاج آلام الكعب والقدم · متى تحتاج إلى جراحة الكاحل؟

### 4.5 Contact Us (`/contact`)
| # | Section | Component |
|---|---|---|
| 1 | Page hero: eyebrow "اتصل بنا", title "جاهزين نسمعك ونساعدك" | `PageHero` |
| 2 | "نرحب بكم في عيادتنا" + clinic cards | `ClinicsSection` |
| 3 | "محتاج مساعدة؟ إحنا دايمًا موجودين" + subtitle | `SectionHeading` |
| 4 | Two columns: `ContactForm` "تقدر تتواصل معنا بكل سهولة" (right) · doctor banner image + "تقديم طلب هاتفيا" dark card + "تابعنا على منصات التواصل الاجتماعي" social icons (left) | `ContactForm`, `ActionCard`, `SocialLinks` |
| 5 | Footer | `Footer` |

---

## 5. Component specifications

### 5.1 `HomeHero`
- Dark rounded frame, swirl background, header overlaid.
- Content (right in RTL): small eyebrow/tagline line, H1 (2 lines, "بثقة" accent), paragraph, primary CTA button.
- Media (left): doctor cut-out photo + secondary image (X-ray/foot) + floating glass badges (e.g. "نعيد لك الحركة بلا ألم", heart/link icons).
- Mobile: stacked — image on top, text centered beneath.
- Props: `eyebrow, title, highlight, description, cta {label, href}, image, secondaryImage, badges[]`.

### 5.2 `PageHero` (inner pages)
- Same dark rounded frame, shorter height (≈ 360px desktop).
- Centered: logo mark → teal eyebrow → white H1.
- Optional `overlapImage` slot (article details) that overlaps the hero's bottom edge.
- Props: `eyebrow, title, overlapImage?`.

### 5.3 `SectionHeading`
- Logo mark (optional) · eyebrow (teal) · title (dark) · optional **echo outline** of the title · optional subtitle.
- Props: `eyebrow?, title, subtitle?, echo?: boolean | number (repeat count; Recovery section uses 3), align?: 'center' | 'start', tone?: 'light' | 'dark'`.
- Echo text must be `aria-hidden="true"`.

### 5.4 `WhyChooseUs` + `FeatureCard`
- Title "لماذا دكتور احمد سمير بشندي" + subtitle "تكون محمية بتقديم المساعدة والرعاية الطبية التي تحتاجها".
- 4 `FeatureCard`s (4 cols desktop, 2×2 mobile): icon (duotone teal/navy) · title · short text.
  1. خبرة متخصصة — خبرة في جراحة العظام والقدم والكاحل مع نتائج مثبتة.
  2. أحدث التقنيات — استخدام التكنولوجيا الطبية الحديثة.
  3. رعاية شاملة — متابعة المريض قبل وبعد العملية.
  4. اهتمام شخصي — توفير استشارة مصممة لكل حالة.
- Home: white container overlapping hero. About: inside mint band with swirl bg (`variant`).

### 5.5 `AboutSection`
- **Variant `home`**: eyebrow "من نحن", title "خبرة طبية... واهتمام إنساني", paragraph, 2 highlights with icons ("تأهيل ودعم بعد التعافي", "إعادة المريض لحياة الطبيعية"), button "من نحن" → `/about`; media side = large image + `StatsCard` row: **250+** عدد المرضى · **6** سنوات الخبرة · **80+** (label TBC).
- **Variant `page`**: two overlapping images, title "نضع صحة المريض على رأس أولوياتنا.", two paragraphs, highlights, WhatsApp-green "اتصل بنا الآن + phone" CTA.
- `StatsCard`: navy/teal tile, big number with `+`, label; count-up animation on scroll (respect `prefers-reduced-motion`).

### 5.6 `ServicesSection` + `ServiceCard`
- `ServiceCard` (notched): image (rounded) · title (centered) · divider · 2-line description · arrow button in notch → `/services/[slug]`. Whole card clickable.
- Section: heading + grid + "عرض المزيد" button → `/services`. Home shows 3 items; mint band background.

### 5.7 `RecoveryMethods`
- Title "طرق للتعافي من الإصابة" with triple echo.
- Center: doctor image (masked/gloved) on a circle arc, sparkle decorations, 2 floating pills ("كل خطوة هي أقرب لحياة بلا ألم", "ابدأ رحلتك نحو التعافي اليوم").
- 4 methods (2 each side), each: icon · teal title · text:
  - العلاج الطبيعي — تمارين وتأهيل لتقوية العضلات وتحسين المرونة.
  - الراحة والتثبيت — إعطاء الجسم الوقت الكافي للشفاء مع تثبيت مكان الإصابة.
  - العلاج الدوائي — استخدام الأدوية لتقليل الألم والالتهابات.
  - التدخل الجراحي — في الحالات المعقدة لإصلاح العظام أو الأربطة.
- Mobile: image on top, methods in 2×2 grid.

### 5.8 `ConferencesSection` + `ConferenceCard`
- Dark navy band, heading tone `dark`.
- `Tabs`: "المؤتمرات المحلية" / "المؤتمرات الدولية" (active = teal filled with icon).
- Carousel of `ConferenceCard` (image + caption overlay, e.g. "مؤتمر الشرق الأوسط للقدم والكاحل", "المؤتمر الأوروبي لجراحة العظام والإصابات", "المؤتمر الدولي لجراحة العظام"); 3 visible desktop / 1.2 mobile; prev/next round buttons; swipe on touch.

### 5.9 `TestimonialsSection` + `VideoTestimonialCard`
- Heading + subtitle "ثقة مرضانا هي أكبر إنجاز لنا...".
- Card: portrait video thumbnail, play on click (modal or inline), name, 5-star rating.
- Carousel with prev/next buttons. Videos lazy-loaded (poster only until interaction).

### 5.10 `PartnersStrip`
- Title "موثوق بنا من قبل المستشفيات والمراكز الأكثر شهرة".
- Row of logo pills (white, soft border). Auto-scrolling marquee on mobile/overflow; pause on hover; static on reduced motion.

### 5.11 `ArticlesSection` + `ArticleCard`
- `ArticleCard` (notched): image · title · 3-line clamped excerpt · arrow → `/articles/[slug]`.
- Section: mint band, heading, 3 cards, "عرض المزيد" → `/articles`.

### 5.12 `VideoShowcase` (About)
- Laptop device frame containing a responsive YouTube/Vimeo embed (lite embed — load iframe on click).

### 5.13 `ClinicsSection` + `ClinicCard`
- Heading "تواصل معنا / نرحب بكم في عيادتنا".
- `ClinicCard` (mint, notched): location icon circle + clinic name · divider · address row (pin icon) · working-hours row (calendar icon) · arrow button → Google Maps link (new tab).
- Data (designs show the same clinic twice — **needs real data**): عيادة فيصل — 481 ش الملك فيصل - برج السلام الطبي — السبت و الاثنين و الخميس من 7 لـ 10 مساء. Doctor banner also mentions "مستشفى دار العظام بالشيخ زايد" → likely 2nd location.

### 5.14 `HelpCta` + `ActionCard`
- Heading "محتاج مساعدة؟ إحنا دايمًا موجودين" + subtitle.
- Two `ActionCard`s side by side (stacked on mobile):
  - **التسجيل اليدوي** (teal): "قم بتعبئة النموذج يدويا..." → button "سجل طلبك ونتواصل معك" → `/contact#form` (or opens form modal).
  - **تقديم طلب هاتفيا** (navy): "اتصل على رقمنا الموحد..." → button "اتصل وقدم طلبك" → `tel:`.
- `ActionCard` props: `icon, title, description, cta, tone: 'teal' | 'navy'`.

### 5.15 `ContactForm` / `BookingForm`
- Fields (floating label on the border, icon at the end):
  | Field | Type | Validation |
  |---|---|---|
  | الاسم | text | required, 2–60 chars |
  | رقم الموبايل | tel | required, Egyptian mobile (`01[0125]\d{8}`, accepts +20) |
  | البريد الالكتروني | email | optional, valid email |
  | الملاحظات | textarea | optional, ≤ 1000 chars |
  | الخدمة (BookingForm only) | hidden/select | pre-filled from page |
- Submit "ارسال" (teal pill). States: idle / loading / success message / error message. Inline Arabic error messages.
- Anti-spam: honeypot + rate limit (and/or reCAPTCHA/Turnstile).
- Delivery: email to clinic + optional WhatsApp/CRM webhook (see §8).

### 5.16 `SocialLinks` / `ShareBar`
- `SocialLinks`: circular icon buttons (Instagram, WhatsApp, LinkedIn, Facebook, TikTok, Snapchat) — config-driven list.
- `ShareBar`: pill with "مشاركة" label + share targets (Facebook share URL, WhatsApp, copy link, email/Gmail; Instagram/TikTok/Snapchat have no web-share URL → use `navigator.share` fallback or copy link).

### 5.17 `DoctorBio` (About)
- Navy rounded card: doctor banner image (right) + title "متخصص في جراحة العظام والإصابات الرياضية..." + paragraph + 3 teal check items.

### 5.18 Shared primitives
`Container`, `Button` (primary teal pill / white / outline / whatsapp; sizes), `IconButton` (round arrow), `NotchedCard`, `Tabs`, `Carousel`, `Input`/`Textarea` with icon + floating label, `Icon` set, `Badge`/glass pill, `Logo` (full + mark), `FloatingContact`, `Header`, `MobileMenu`, `Footer`, `NewsletterForm`.

---

## 6. Component → page matrix

| Component | Home | About | Services | Service details | Articles | Article details | Contact |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Header / Footer / FloatingContact | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| HomeHero | ✔ | | | | | | |
| PageHero | | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| WhyChooseUs | ✔ | ✔ | | | | | |
| AboutSection | ✔ home | ✔ page | | | | | |
| ServicesSection / ServiceCard | ✔ | | ✔ | | | | |
| RecoveryMethods | ✔ | ✔ | | | | | |
| ConferencesSection | ✔ | | | | | | |
| TestimonialsSection | ✔ | | | | | | |
| PartnersStrip | ✔ | ✔ | | | | | |
| ArticlesSection / ArticleCard | ✔ | | | | ✔ | | |
| VideoShowcase / DoctorBio | | ✔ | | | | | |
| BookingForm / ContactForm | | | | ✔ | | | ✔ |
| RichContent / ShareBar | | | | ✔ | | ✔ | |
| ClinicsSection | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| HelpCta (2 cards) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | phone card only |

---

## 7. Content model

Every user-facing text field is localized. Language-neutral fields (slug, images, numbers, URLs, dates) are stored once.

```ts
type Locale = 'ar' | 'en';
type Localized<T> = Record<Locale, T>;   // e.g. { ar: 'جراحة العظام العامة', en: 'General Orthopedic Surgery' }

type Service = {
  slug: string;                       // shared, English (e.g. "general-orthopedic-surgery")
  title: Localized<string>; excerpt: Localized<string>;
  body: Localized<RichText>;          // paragraphs, bullet list, numbered steps
  image: Image & { alt: Localized<string> }; gallery?: (Image & { alt: Localized<string> })[];
  order: number; featuredOnHome: boolean;
  seo: Localized<Seo>;
};

type Article = {
  slug: string;
  title: Localized<string>; excerpt: Localized<string>; body: Localized<RichText>;
  coverImage: Image & { alt: Localized<string> };
  publishedAt: string; views: number;
  availableIn: Locale[];              // article may exist in one language only
  featuredOnHome: boolean; seo: Localized<Seo>;
};

type Clinic = { name: Localized<string>; address: Localized<string>; hours: Localized<string>; mapUrl: string; phone?: string };
type Conference = { title: Localized<string>; image: Image; type: 'local' | 'international'; year?: number };
type Testimonial = { name: Localized<string>; rating: 1|2|3|4|5; videoUrl: string; poster: Image };
type Partner = { name: Localized<string>; logo: Image; url?: string };
type SiteSettings = {
  phones: string[]; hotline: string; whatsapp: string; email: string; city: Localized<string>;
  socials: { platform: 'facebook'|'instagram'|'tiktok'|'snapchat'|'linkedin'|'whatsapp'; url: string }[];
  stats: { value: number; suffix?: string; label: Localized<string> }[];
  doctorBio: Localized<string>;
};
```

UI strings (not content) live in `messages/ar.json` and `messages/en.json`, grouped by component (e.g. `header.nav.services`, `contactForm.errors.phoneInvalid`).

Content source: start with local JSON/MDX files; keep a data-access layer so a headless CMS (Sanity / Strapi / Contentful) can be plugged in later without touching components.

---

## 8. Functional requirements

| ID | Requirement |
|---|---|
| FR-1 | All phone CTAs use `tel:` links; WhatsApp CTAs use `https://wa.me/<number>?text=<prefilled>`. |
| FR-2 | Contact & booking forms validate client- and server-side and send to clinic email (+ optional webhook). |
| FR-3 | Newsletter form stores email (Mailchimp/Brevo or DB) with duplicate handling and success message. |
| FR-4 | Article view counter increments once per session/visitor. |
| FR-5 | Lists (services/articles) support pagination with SEO-friendly URLs (`?page=2`). |
| FR-6 | Carousels: keyboard accessible, swipe on touch, RTL direction (next = left). |
| FR-7 | Active nav link reflects current route (including detail pages). |
| FR-8 | Clinic card arrow opens Google Maps in new tab. |
| FR-9 | Analytics events: `call_click`, `whatsapp_click`, `form_submit`, `newsletter_subscribe`, `share_click`. |
| FR-10 | 404 page in same visual language, in both languages. |
| FR-11 | Language switcher on every page; switching keeps the visitor on the equivalent page and remembers the choice (cookie). |
| FR-12 | All pages, components, form messages, emails' subject lines and meta tags are available in Arabic and English. |
| FR-13 | Form submissions record the visitor's language so the clinic replies in the right language. WhatsApp pre-filled text follows the page language. |
| FR-14 | Analytics events include a `locale` property. |

---

## 9. Non-functional requirements

- **Bilingual RTL/LTR**: `<html lang="ar" dir="rtl">` / `<html lang="en" dir="ltr">` per locale; logical CSS properties only; directional icons mirrored (see §2.5). Every component is checked in both directions.
- **Responsive**: pixel-faithful at 375 / 768 / 1440, in both languages.
- **Performance**: next-gen images (AVIF/WebP) with responsive `srcset`, lazy-load below the fold, self-hosted subset Arabic font with `font-display: swap`, lite video embeds.
- **SEO**: per-page, per-language title/description and Open Graph tags (`og:locale` = `ar_EG` / `en_US`), `MedicalBusiness`/`Physician` + `Article` JSON-LD in the page language, `hreflang` alternates (`ar`, `en`, `x-default` → `ar`) on every page, one sitemap listing both languages, self-referencing canonical per language, English slugs shared by both languages.
- **Fonts**: load only the font for the active language (Arabic font for `/ar`, Latin font for `/en`) to keep pages fast.
- **Accessibility**: WCAG 2.1 AA — contrast (check teal on mint), focus states, alt text, labelled form fields, `aria-hidden` on decorative echo text & swirls, reduced-motion support.
- **Security / privacy**: HTTPS, form rate-limiting, no PII in URLs, privacy notice for collected form data.
- **Browser support**: last 2 versions of Chrome, Safari (iOS), Edge, Firefox, Samsung Internet.

---

## 10. Suggested tech stack (proposal)
- **Next.js (App Router) + TypeScript** — SSG for pages, ISR for articles/services.
- **next-intl** for routing (`/[locale]/...`), translation files, locale detection middleware, and date/number formatting.
- **Tailwind CSS** (logical utilities like `ms-*`, `ps-*`, `start-*`, plus `rtl:`/`ltr:` variants for icon flips) or CSS Modules + design tokens.
- **Swiper / Embla** for carousels (RTL support).
- **React Hook Form + Zod** for forms; API route → email (Resend/SMTP).
- Deploy on Vercel / Netlify.

---

## 11. Build plan (milestones)

| # | Milestone | Deliverables |
|---|---|---|
| M1 | Foundation | Project setup, tokens, fonts (AR + EN), **i18n routing (`/ar`, `/en`), translation files, RTL/LTR switching**, primitives (Button, NotchedCard, Input, SectionHeading, Container) |
| M2 | Layout | Header + mobile menu + **language switcher**, Footer (notches, newsletter), FloatingContact, PageHero |
| M3 | **Core components (priority)** | `HomeHero`, `WhyChooseUs`, `AboutSection` (both variants) |
| M4 | Home sections | Services, RecoveryMethods, Conferences, Testimonials, Partners, Articles, Clinics, HelpCta |
| M5 | Pages | Home, About, Services list/details, Articles list/details, Contact |
| M6 | Forms & integrations | Contact/booking API, newsletter, analytics events |
| M7 | QA & launch | Responsive QA **in both languages/directions**, a11y & Lighthouse audits, SEO (`hreflang`, sitemap), AR + EN content entry |

---

## 12. Open questions / issues found in designs

1. **Placeholder content**: article excerpts are Arabic lorem ipsum ("لوريم إيبسوم..."); both clinic cards are identical ("عيادة فيصل"); header phone `010 123 45 678` differs from footer phones `(+20) 010 950 96 444` / `010 336 74 666` and the banner numbers → need the real list.
2. Label of the **"80+" stat** is unreadable in the screenshots.
3. Hero CTA label and destination on Home (book appointment? → contact form or WhatsApp?).
4. Conference tabs: confirm labels (local vs. international) and whether each card links to a gallery/detail.
5. Testimonials: are they real patient videos (consent needed) or images? Hosting (YouTube vs. self-hosted)?
6. Partner logos in the design are placeholders (Interlock, Nietzsche, Layers, Spherule) → need real hospital logos.
7. Where do form submissions go (email address, WhatsApp, CRM)? Who answers, and expected response time for the success message?
8. Social links: footer pill shows FB/IG/TikTok/Snapchat, contact page shows IG/WhatsApp/LinkedIn/FB/TikTok — final list?
9. Font family and exact color values — need the Figma file.
10. **English content**: who writes/translates the English copy (services, articles, bio)? There are no English designs. Should the English pages copy the Arabic layout mirrored, or does the designer want to review them? Is the English font approved?
11. Is the "التسجيل اليدوي" CTA a link to `/contact` or an in-page modal form?
12. Footer email `ahmedsamir@gmail.com` — confirm it's the public contact address.
13. If an article exists only in Arabic, hide it on the English site (current assumption) or show it with an "Arabic only" note?
14. Should the email the clinic receives from the forms always be in Arabic, whatever language the visitor used?
