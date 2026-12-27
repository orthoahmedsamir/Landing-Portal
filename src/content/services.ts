import { routing } from "@/i18n/routing";
import { pick, type Block, type Localized } from "./types";

/**
 * Services (PRD §7 Service).
 * TODO(client): the designs only show 3 services (repeated). Items marked `draft` are
 * suggestions to confirm or remove, and all body copy needs medical review.
 */
type ServiceRecord = {
  slug: string;
  title: Localized<string>;
  excerpt: Localized<string>;
  /** Opening paragraph and the bullet list of what the service covers. */
  intro: Localized<string>;
  covers: Localized<string[]>;
  closing: Localized<string>;
  image: string | null;
  secondaryImage: string | null;
  order: number;
  featuredOnHome: boolean;
  draft?: boolean;
};

/** Treatment journey shown on every service page (design: "1-التشخيص الأولي" … "5-التقييم المستمر"). */
const treatmentSteps: Localized<{ title: string; text: string }[]> = {
  ar: [
    { title: "التشخيص الأولي", text: "استقبال المريض وإجراء الفحوصات اللازمة مثل الأشعة والتحاليل لتحديد طبيعة المشكلة." },
    { title: "وضع خطة العلاج", text: "تحديد ما إذا كان العلاج دوائي، طبيعي أو جراحي حسب حالة المريض." },
    { title: "التدخل الجراحي عند الحاجة", text: "إجراء العمليات الجراحية بأعلى معايير الأمان والدقة." },
    { title: "الرعاية بعد العملية", text: "متابعة طبية دقيقة مع برنامج علاج طبيعي وتأهيل لاستعادة الحركة والوظائف." },
    { title: "التقييم المستمر", text: "متابعة دورية للتأكد من نجاح العلاج وتحسن حالة المريض على المدى الطويل." },
  ],
  en: [
    { title: "Initial diagnosis", text: "We examine the patient and run the needed tests, such as X-rays and lab work, to understand the problem." },
    { title: "Treatment plan", text: "We decide whether medication, physiotherapy or surgery is right for the patient's case." },
    { title: "Surgery when needed", text: "Procedures are performed to the highest standards of safety and precision." },
    { title: "Post-operative care", text: "Close medical follow-up with a physiotherapy and rehab program to restore movement and function." },
    { title: "Ongoing assessment", text: "Regular check-ups to confirm the treatment worked and the patient keeps improving long term." },
  ],
};

const services: ServiceRecord[] = [
  {
    slug: "general-orthopedic-surgery",
    title: { ar: "جراحة العظام العامة", en: "General Orthopedic Surgery" },
    excerpt: {
      ar: "علاج الكسور، إصلاح الأربطة، وترميم الغضاريف.",
      en: "Fracture treatment, ligament repair and cartilage restoration.",
    },
    intro: {
      ar: "خدمة جراحة العظام العامة تقدم حلول متكاملة لعلاج أمراض وإصابات العظام والمفاصل والعضلات. نعتمد على أحدث التقنيات الطبية والجراحية لتشخيص الحالات بدقة وتقديم العلاج المناسب سواء كان جراحيًا أو غير جراحي. هدفنا هو استعادة الحركة، تقليل الألم، وتحسين جودة حياة المريض.",
      en: "Our general orthopedic surgery service offers complete solutions for bone, joint and muscle conditions and injuries. We use the latest medical and surgical techniques to diagnose accurately and provide the right treatment, surgical or not. Our goal is to restore movement, reduce pain and improve quality of life.",
    },
    covers: {
      ar: [
        "معالجة الكسور وإصابات العظام.",
        "علاج خشونة المفاصل في الركبة والورك.",
        "جراحات إصلاح الأوتار والأربطة.",
        "علاج التشوهات الخلقية والمكتسبة بالعظام.",
        "المتابعة بعد العمليات مع خطط إعادة التأهيل.",
      ],
      en: [
        "Treating fractures and bone injuries.",
        "Treating knee and hip osteoarthritis.",
        "Tendon and ligament repair surgery.",
        "Treating congenital and acquired bone deformities.",
        "Post-operative follow-up with rehabilitation plans.",
      ],
    },
    closing: {
      ar: "في عيادتنا، نعتمد على مزيج من الخبرة الطبية الطويلة وأحدث التقنيات العالمية لتقديم حلول علاجية فعّالة وآمنة تناسب كل مريض على حدة، ونولي اهتمامًا خاصًا بمرحلة ما بعد العملية لضمان أفضل النتائج على المدى الطويل.",
      en: "At our clinic, we combine long medical experience with the latest techniques to provide effective, safe treatment tailored to each patient, with special attention to the recovery period after surgery for the best long-term results.",
    },
    image: "/images/services/general-orthopedic-surgery.webp",
    secondaryImage: "/images/services/detail-secondary.webp",
    order: 1,
    featuredOnHome: true,
  },
  {
    slug: "foot-and-ankle-surgery",
    title: { ar: "جراحة القدم والكاحل", en: "Foot & Ankle Surgery" },
    excerpt: {
      ar: "تصحيح التشوهات، علاج التمزقات، وإصلاح إصابات الملاعب.",
      en: "Deformity correction, tear treatment and repair of sports injuries.",
    },
    intro: {
      ar: "القدم والكاحل يحملان وزن الجسم بالكامل في كل خطوة، لذلك تؤثر مشاكلهما بشكل مباشر على الحياة اليومية. نقدم تشخيصًا دقيقًا وعلاجًا متخصصًا لجميع حالات القدم والكاحل، من الإصابات الحادة إلى المشاكل المزمنة والتشوهات.",
      en: "The foot and ankle carry the body's full weight with every step, so their problems affect daily life directly. We offer accurate diagnosis and specialized treatment for all foot and ankle conditions, from acute injuries to chronic problems and deformities.",
    },
    covers: {
      ar: [
        "علاج كسور والتواءات الكاحل.",
        "إصلاح تمزق وتر أكيلس.",
        "تصحيح إبهام القدم الأروح والقدم المسطحة.",
        "علاج آلام الكعب والشوكة العظمية.",
        "مناظير مفصل الكاحل.",
      ],
      en: [
        "Treating ankle fractures and sprains.",
        "Achilles tendon tear repair.",
        "Bunion and flat foot correction.",
        "Treating heel pain and heel spurs.",
        "Ankle arthroscopy.",
      ],
    },
    closing: {
      ar: "نضع لكل مريض خطة علاج تناسب حالته ونشاطه اليومي، مع متابعة دقيقة حتى العودة الكاملة للمشي والحركة دون ألم.",
      en: "Every patient gets a plan that fits their condition and daily activity, with close follow-up until they are walking and moving again without pain.",
    },
    image: "/images/services/foot-and-ankle-surgery.webp",
    secondaryImage: "/images/services/detail-secondary.webp",
    order: 2,
    featuredOnHome: true,
  },
  {
    slug: "sports-injuries",
    title: { ar: "علاج الإصابات الرياضية", en: "Sports Injury Treatment" },
    excerpt: {
      ar: "خطط علاجية وتأهيلية للعودة للرياضة بأمان.",
      en: "Treatment and rehab plans to get back to sport safely.",
    },
    intro: {
      ar: "سواء كنت رياضيًا محترفًا أو تمارس الرياضة كهواية، نساعدك على التعافي من الإصابة والعودة للملعب بأمان. نجمع بين التشخيص الدقيق والعلاج الحديث وبرامج التأهيل المصممة لكل رياضة.",
      en: "Whether you are a professional athlete or play for fun, we help you recover from injury and return to play safely. We combine accurate diagnosis, modern treatment and rehab programs designed for each sport.",
    },
    covers: {
      ar: [
        "إصابات الرباط الصليبي والغضروف الهلالي.",
        "التواءات وتمزقات العضلات والأربطة.",
        "إصابات الكتف والكوع لدى الرياضيين.",
        "برامج التأهيل والعودة للنشاط الرياضي.",
      ],
      en: [
        "ACL and meniscus injuries.",
        "Muscle and ligament sprains and tears.",
        "Shoulder and elbow injuries in athletes.",
        "Rehab and return-to-sport programs.",
      ],
    },
    closing: {
      ar: "هدفنا ليس فقط علاج الإصابة، بل حمايتك من تكرارها من خلال برامج تقوية وإرشادات مناسبة لنوع رياضتك.",
      en: "Our goal is not only to treat the injury but to keep it from coming back, with strengthening programs and advice for your sport.",
    },
    image: "/images/services/sports-injuries.webp",
    secondaryImage: "/images/services/detail-secondary.webp",
    order: 3,
    featuredOnHome: true,
  },
  {
    slug: "arthroscopy",
    title: { ar: "مناظير المفاصل", en: "Joint Arthroscopy" },
    excerpt: {
      ar: "تشخيص وعلاج مشاكل المفاصل بأقل تدخل جراحي.",
      en: "Diagnosing and treating joint problems with minimally invasive surgery.",
    },
    intro: {
      ar: "المنظار الجراحي يسمح بتشخيص وعلاج مشاكل المفاصل من خلال فتحات صغيرة، مما يعني ألمًا أقل وتعافيًا أسرع وعودة أسرع للحياة الطبيعية.",
      en: "Arthroscopy lets us diagnose and treat joint problems through small incisions, which means less pain, faster recovery and a quicker return to normal life.",
    },
    covers: {
      ar: ["مناظير الركبة.", "مناظير الكاحل.", "إصلاح الغضاريف والأربطة بالمنظار."],
      en: ["Knee arthroscopy.", "Ankle arthroscopy.", "Arthroscopic cartilage and ligament repair."],
    },
    closing: {
      ar: "نحدد مع كل مريض ما إذا كان المنظار هو الخيار الأنسب لحالته بعد التشخيص الكامل.",
      en: "After a full diagnosis, we decide with each patient whether arthroscopy is the right option.",
    },
    image: "/images/services/general-orthopedic-surgery.webp",
    secondaryImage: "/images/services/detail-secondary.webp",
    order: 4,
    featuredOnHome: false,
    draft: true,
  },
  {
    slug: "fracture-care",
    title: { ar: "علاج الكسور المعقدة", en: "Complex Fracture Care" },
    excerpt: {
      ar: "تثبيت الكسور المعقدة ومتابعة الالتئام حتى التعافي.",
      en: "Fixing complex fractures and following healing through recovery.",
    },
    intro: {
      ar: "الكسور المعقدة تحتاج إلى تقييم دقيق وتثبيت جراحي مناسب لضمان التئام العظام في وضعها الصحيح واستعادة وظيفة الطرف بالكامل.",
      en: "Complex fractures need careful assessment and the right surgical fixation so bones heal in the correct position and the limb regains full function.",
    },
    covers: {
      ar: ["تثبيت الكسور بالشرائح والمسامير.", "علاج الكسور المفصلية.", "علاج الكسور التي لم تلتئم بشكل صحيح."],
      en: ["Fixation with plates and screws.", "Treating fractures that involve joints.", "Treating fractures that did not heal correctly."],
    },
    closing: {
      ar: "نتابع مراحل الالتئام بانتظام ونضع برنامج تأهيل يعيد القوة والحركة تدريجيًا.",
      en: "We follow healing closely and set a rehab program that gradually restores strength and movement.",
    },
    image: "/images/services/foot-and-ankle-surgery.webp",
    secondaryImage: "/images/services/detail-secondary.webp",
    order: 5,
    featuredOnHome: false,
    draft: true,
  },
  {
    slug: "flat-foot-correction",
    title: { ar: "تصحيح تشوهات القدم", en: "Foot Deformity Correction" },
    excerpt: {
      ar: "علاج القدم المسطحة وإبهام القدم الأروح والتشوهات الخلقية.",
      en: "Treating flat foot, bunions and congenital deformities.",
    },
    intro: {
      ar: "تشوهات القدم قد تسبب ألمًا وصعوبة في المشي واختيار الأحذية. نقدم حلولًا علاجية وجراحية لتصحيح شكل القدم وتحسين وظيفتها لدى الأطفال والكبار.",
      en: "Foot deformities can cause pain and make walking and finding shoes difficult. We offer treatment and surgery to correct the foot's shape and improve how it works, for children and adults.",
    },
    covers: {
      ar: ["القدم المسطحة.", "إبهام القدم الأروح.", "تشوهات القدم الخلقية لدى الأطفال."],
      en: ["Flat foot.", "Bunions (hallux valgus).", "Congenital foot deformities in children."],
    },
    closing: {
      ar: "نبدأ دائمًا بالحلول غير الجراحية متى أمكن، ونلجأ للجراحة عندما تكون الخيار الأفضل للمريض.",
      en: "We always start with non-surgical options when possible, and recommend surgery when it is the best choice for the patient.",
    },
    image: "/images/services/sports-injuries.webp",
    secondaryImage: "/images/services/detail-secondary.webp",
    order: 6,
    featuredOnHome: false,
    draft: true,
  },
];

export type ServiceSummary = {
  slug: string;
  title: string;
  excerpt: string;
  image: string | null;
};

export type ServiceDetail = ServiceSummary & {
  secondaryImage: string | null;
  /** Content above the steps: intro + covers list. */
  intro: Block[];
  steps: { title: string; text: string }[];
  closing: Block[];
};

function summary(s: ServiceRecord, locale: string): ServiceSummary {
  return { slug: s.slug, title: pick(s.title, locale), excerpt: pick(s.excerpt, locale), image: s.image };
}

export function getServices(locale: string, opts: { featuredOnly?: boolean } = {}): ServiceSummary[] {
  return services
    .filter((s) => !opts.featuredOnly || s.featuredOnHome)
    .sort((a, b) => a.order - b.order)
    .map((s) => summary(s, locale));
}

export function getService(slug: string, locale: string): ServiceDetail | null {
  const s = services.find((x) => x.slug === slug);
  if (!s) return null;
  return {
    ...summary(s, locale),
    secondaryImage: s.secondaryImage,
    intro: [
      { type: "p", text: pick(s.intro, locale) },
      { type: "list", items: pick(s.covers, locale) },
    ],
    steps: pick(treatmentSteps, locale),
    closing: [{ type: "p", text: pick(s.closing, locale) }],
  };
}

/** The standard treatment journey, also used for services managed in Firestore. */
export function getTreatmentSteps(locale: string) {
  return pick(treatmentSteps, locale);
}

export function getServiceParams() {
  return routing.locales.flatMap((locale) => services.map((s) => ({ locale, slug: s.slug })));
}
