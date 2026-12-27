import { routing, type Locale } from "@/i18n/routing";
import { pick, type Block, type Localized } from "./types";

/**
 * Articles (PRD §7 Article).
 * TODO(client): article copy in the designs is placeholder text — everything below is a draft
 * that needs medical review before launch.
 */
type ArticleRecord = {
  slug: string;
  title: Localized<string>;
  excerpt: Localized<string>;
  body: Localized<Block[]>;
  coverImage: string | null;
  publishedAt: string;
  /** TODO(PRD FR-4): replace with a real per-visitor counter. */
  views: number;
  /** Article may exist in one language only; it is hidden from the other (PRD §2.5). */
  availableIn: Locale[];
  featuredOnHome: boolean;
};

const articles: ArticleRecord[] = [
  {
    slug: "preventing-knee-injuries",
    title: { ar: "كيفية الوقاية من إصابات الركبة", en: "How to Prevent Knee Injuries" },
    excerpt: {
      ar: "تعتبر الركبة من أكثر المفاصل عرضة للإصابات. إليك أهم الإرشادات البسيطة لحمايتها أثناء الرياضة والحياة اليومية.",
      en: "The knee is one of the joints most prone to injury. Here are simple tips to protect it during sport and everyday life.",
    },
    body: {
      ar: [
        { type: "p", text: "تُعتبر الركبة من أكثر المفاصل عرضة للإصابات نظرًا لدورها الحيوي في الحركة اليومية والأنشطة الرياضية. وتؤثر إصابات الركبة بشكل مباشر على القدرة على المشي، ممارسة الرياضة، وحتى القيام بالأنشطة البسيطة. لكن الخبر الجيد أن الوقاية ممكنة من خلال اتباع بعض الإرشادات البسيطة والفعّالة." },
        {
          type: "numbered",
          items: [
            { title: "تقوية العضلات المحيطة بالركبة", text: "العضلات القوية، خاصة عضلات الفخذ والأوتار الخلفية، تساعد في دعم المفصل وتقليل الضغط عليه. يمكن ممارسة تمارين مثل القرفصاء الخفيفة وتمارين الإطالة بشكل منتظم." },
            { title: "ممارسة الإحماء قبل التمارين", text: "الدخول في نشاط رياضي قوي دون إحماء قد يسبب تمزق الأربطة أو إجهاد العضلات. لذلك، يُنصح بممارسة تمارين الإحماء والإطالة لمدة 10 دقائق قبل أي نشاط رياضي." },
            { title: "الحفاظ على وزن صحي", text: "زيادة الوزن تضاعف الضغط على مفصل الركبة أثناء المشي أو الحركة، مما يزيد من احتمالية الإصابة. المحافظة على وزن مثالي يساعد في تقليل العبء عن المفصل." },
            { title: "ارتداء أحذية مناسبة", text: "الأحذية المريحة والمصممة بشكل صحيح تساعد في امتصاص الصدمات وتوزيع الوزن بشكل متوازن، مما يحمي الركبة من الإجهاد الزائد." },
            { title: "تجنّب الحركات المفاجئة والعنيفة", text: "القفز الخاطئ أو تغيير الاتجاه بشكل سريع قد يسبب إصابات في الأربطة والغضاريف. يُفضل ممارسة الرياضة بحركات مدروسة وبطريقة صحيحة لتقليل الخطر." },
          ],
        },
        { type: "p", text: "الوقاية من إصابات الركبة لا تتطلب مجهودًا كبيرًا، بل تحتاج فقط إلى وعي وعادات صحية سليمة. من خلال تقوية العضلات، ممارسة الإحماء، المحافظة على الوزن الصحي، واستخدام أحذية مناسبة، يمكنك حماية ركبتيك والتمتع بحياة أكثر نشاطًا وراحة." },
      ],
      en: [
        { type: "p", text: "The knee is one of the joints most prone to injury because of its key role in daily movement and sport. Knee injuries directly affect your ability to walk, play sport and even do simple tasks. The good news is that prevention is possible with a few simple, effective habits." },
        {
          type: "numbered",
          items: [
            { title: "Strengthen the muscles around the knee", text: "Strong muscles, especially the quadriceps and hamstrings, support the joint and reduce the load on it. Try light squats and stretching exercises regularly." },
            { title: "Warm up before exercise", text: "Jumping into intense activity without warming up can tear ligaments or strain muscles. Spend about 10 minutes warming up and stretching before any sport." },
            { title: "Keep a healthy weight", text: "Extra weight multiplies the pressure on the knee when you walk or move, which raises the risk of injury. A healthy weight takes load off the joint." },
            { title: "Wear the right shoes", text: "Comfortable, well-designed shoes absorb shock and spread your weight evenly, protecting the knee from extra strain." },
            { title: "Avoid sudden, forceful movements", text: "Landing badly or changing direction too quickly can injure ligaments and cartilage. Move in a controlled way and use correct technique to lower the risk." },
          ],
        },
        { type: "p", text: "Preventing knee injuries doesn't take much effort — just awareness and healthy habits. By strengthening your muscles, warming up, keeping a healthy weight and wearing the right shoes, you can protect your knees and enjoy a more active, comfortable life." },
      ],
    },
    coverImage: "/images/articles/preventing-knee-injuries.webp",
    publishedAt: "2025-03-20",
    views: 235,
    availableIn: ["ar", "en"],
    featuredOnHome: true,
  },
  {
    slug: "heel-and-foot-pain",
    title: { ar: "أسباب وآليات علاج آلام الكعب والقدم", en: "Heel and Foot Pain: Causes and Treatments" },
    excerpt: {
      ar: "آلام الكعب من أكثر الشكاوى شيوعًا. تعرّف على أسبابها المختلفة وطرق العلاج المتاحة من الراحة حتى التدخل الجراحي.",
      en: "Heel pain is one of the most common complaints. Learn its causes and the treatments available, from rest to surgery.",
    },
    body: {
      ar: [
        { type: "p", text: "آلام الكعب والقدم من أكثر الشكاوى التي نقابلها في العيادة، وغالبًا ما تبدأ بشكل بسيط ثم تزداد مع الوقت إذا لم يتم التعامل معها مبكرًا." },
        { type: "h", text: "أشهر الأسباب" },
        { type: "list", items: ["التهاب اللفافة الأخمصية.", "الشوكة العظمية في الكعب.", "التهاب وتر أكيلس.", "ارتداء أحذية غير مناسبة أو الوقوف لفترات طويلة."] },
        {
          type: "numbered",
          items: [
            { title: "الراحة وتعديل النشاط", text: "تقليل الوقوف والمشي لفترات طويلة يمنح الأنسجة فرصة للتعافي." },
            { title: "تمارين الإطالة", text: "إطالة عضلات السمانة واللفافة الأخمصية يوميًا تخفف الألم بشكل ملحوظ." },
            { title: "الأحذية والدعامات الطبية", text: "النعل الطبي المناسب يوزع الضغط ويخفف الحمل عن الكعب." },
            { title: "التدخل الجراحي", text: "في الحالات التي لا تستجيب للعلاج التحفظي لعدة أشهر، قد يكون التدخل الجراحي هو الحل." },
          ],
        },
        { type: "p", text: "إذا استمر الألم لأكثر من بضعة أسابيع، ننصح بزيارة الطبيب لتحديد السبب بدقة ووضع خطة العلاج المناسبة." },
      ],
      en: [
        { type: "p", text: "Heel and foot pain is one of the most common complaints we see at the clinic. It often starts mild and gets worse over time if it isn't treated early." },
        { type: "h", text: "Common causes" },
        { type: "list", items: ["Plantar fasciitis.", "Heel spurs.", "Achilles tendinitis.", "Unsuitable shoes or standing for long periods."] },
        {
          type: "numbered",
          items: [
            { title: "Rest and activity changes", text: "Cutting down on long periods of standing and walking gives the tissues a chance to heal." },
            { title: "Stretching", text: "Stretching the calf muscles and plantar fascia every day noticeably eases the pain." },
            { title: "Shoes and medical insoles", text: "The right insole spreads pressure and takes load off the heel." },
            { title: "Surgery", text: "When the pain doesn't respond to conservative treatment for several months, surgery may be the answer." },
          ],
        },
        { type: "p", text: "If the pain lasts more than a few weeks, see a doctor to find the exact cause and set the right treatment plan." },
      ],
    },
    coverImage: "/images/articles/heel-and-foot-pain.webp",
    publishedAt: "2025-03-12",
    views: 180,
    availableIn: ["ar", "en"],
    featuredOnHome: true,
  },
  {
    slug: "when-do-you-need-ankle-surgery",
    title: { ar: "متى تحتاج إلى جراحة الكاحل؟", en: "When Do You Need Ankle Surgery?" },
    excerpt: {
      ar: "ليست كل إصابات الكاحل تحتاج إلى جراحة. نوضح لك الحالات التي يكون فيها التدخل الجراحي هو الحل الأفضل.",
      en: "Not every ankle injury needs surgery. We explain the cases where surgery is the best option.",
    },
    body: {
      ar: [
        { type: "p", text: "معظم إصابات الكاحل مثل الالتواءات البسيطة تتحسن بالراحة والعلاج الطبيعي، لكن هناك حالات يكون فيها التدخل الجراحي ضروريًا لاستعادة ثبات المفصل ووظيفته." },
        {
          type: "numbered",
          items: [
            { title: "الكسور غير المستقرة", text: "الكسور التي تؤثر على ثبات المفصل تحتاج غالبًا إلى تثبيت جراحي لضمان الالتئام الصحيح." },
            { title: "تمزق الأربطة الكامل", text: "التمزق الكامل أو الالتواءات المتكررة قد تسبب عدم ثبات مزمن يحتاج إلى إصلاح جراحي." },
            { title: "تمزق وتر أكيلس", text: "خاصة لدى الرياضيين، قد يكون الإصلاح الجراحي هو الخيار الأفضل للعودة السريعة للنشاط." },
            { title: "الألم المزمن الذي لا يستجيب للعلاج", text: "عند فشل العلاج التحفظي، قد يساعد المنظار في علاج مشاكل الغضاريف داخل المفصل." },
          ],
        },
        { type: "p", text: "القرار الجراحي يُتخذ دائمًا بعد فحص دقيق وتصوير مناسب، ومناقشة جميع الخيارات المتاحة مع المريض." },
      ],
      en: [
        { type: "p", text: "Most ankle injuries, like mild sprains, get better with rest and physiotherapy. But in some cases surgery is needed to restore the joint's stability and function." },
        {
          type: "numbered",
          items: [
            { title: "Unstable fractures", text: "Fractures that affect joint stability usually need surgical fixation so they heal correctly." },
            { title: "Complete ligament tears", text: "A complete tear or repeated sprains can cause chronic instability that needs surgical repair." },
            { title: "Achilles tendon rupture", text: "Especially for athletes, surgical repair may be the best way back to activity." },
            { title: "Chronic pain that doesn't respond to treatment", text: "When conservative treatment fails, arthroscopy can help treat cartilage problems inside the joint." },
          ],
        },
        { type: "p", text: "The decision to operate is always made after a careful examination and the right imaging, and after discussing every option with the patient." },
      ],
    },
    coverImage: "/images/articles/when-do-you-need-ankle-surgery.webp",
    publishedAt: "2025-03-01",
    views: 142,
    availableIn: ["ar", "en"],
    featuredOnHome: true,
  },
];

export type ArticleSummary = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  publishedAt: string;
  /** The details page the card links to. */
  href: string;
  /** Imported Facebook video posts get a play badge on the card. */
  type?: "video" | "content";
};

export type ArticleDetail = ArticleSummary & { body: Block[]; views: number };

function isAvailable(a: ArticleRecord, locale: string) {
  return a.availableIn.includes(locale as Locale);
}

function summary(a: ArticleRecord, locale: string): ArticleSummary {
  return {
    slug: a.slug,
    title: pick(a.title, locale),
    excerpt: pick(a.excerpt, locale),
    coverImage: a.coverImage,
    publishedAt: a.publishedAt,
    href: `/articles/${a.slug}`,
  };
}

export function getArticles(locale: string, opts: { featuredOnly?: boolean; limit?: number } = {}): ArticleSummary[] {
  return articles
    .filter((a) => isAvailable(a, locale))
    .filter((a) => !opts.featuredOnly || a.featuredOnHome)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, opts.limit ?? Infinity)
    .map((a) => summary(a, locale));
}

/** Returns null when the slug is unknown or the article isn't published in this language. */
export function getArticle(slug: string, locale: string): ArticleDetail | null {
  const a = articles.find((x) => x.slug === slug);
  if (!a || !isAvailable(a, locale)) return null;
  return { ...summary(a, locale), body: pick(a.body, locale), views: a.views };
}

export function getArticleParams() {
  return routing.locales.flatMap((locale) =>
    articles.filter((a) => isAvailable(a, locale)).map((a) => ({ locale, slug: a.slug })),
  );
}
