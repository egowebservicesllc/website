/**
 * Paid-ads landing pages: /lp/<slug>.
 *
 * One page per service so the ad and the page say the same thing (message
 * match). Point each campaign's final URL at its page and add UTM tags, e.g.
 *   https://www.egowebservices.com/lp/cloud-consulting?utm_source=linkedin&utm_medium=paid_social&utm_campaign=cloud-q4
 *
 * These pages are noindex (ads only) and kept out of the sitemap, so they don't
 * compete with the main site in Google search. Edit copy freely here.
 */
import type { FaqItem, ServiceId } from "@/lib/site";

export interface LandingPageConfig {
  slug: string;
  serviceId: ServiceId;
  /** Browser tab / share title. */
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  headline: string;
  /** Part of the headline shown in brand blue. */
  highlight: string;
  subheadline: string;
  bullets: string[];
  priceFrom: string;
  benefits: { title: string; desc: string }[];
  faq: FaqItem[];
  image: string;
  imageAlt: string;
  /** Who replies and takes the call, e.g. "a senior designer". Default: "a senior engineer". */
  team?: string;
  /** Step 3 of "How it works". Default: engineers build, launch and support it 24/7. */
  deliverStep?: string;
  /** Show the cloud-platform logos and the 24/7 stat. Default true; off for design and marketing. */
  techTrust?: boolean;
  /** Optional "what you get at each stage" section. */
  stages?: { title: string; desc: string; get: string }[];
  stagesNote?: string;
}

const commonFaq: FaqItem[] = [
  {
    q: "Is the quote really free?",
    a: "Yes. You tell us what you need, we send a clear proposal with fixed pricing. There's no obligation and no pressure to sign.",
  },
  {
    q: "Do you work with businesses in my country?",
    a: "Yes. We work with businesses worldwide, remotely and across time zones, on cloud regions around the globe. Prices are quoted in USD.",
  },
];

export const LANDING_PAGES: LandingPageConfig[] = [
  {
    slug: "google-cloud",
    serviceId: "consulting",
    metaTitle: "Google Cloud Partner: Migration & Consulting",
    metaDescription:
      "Move to Google Cloud with a Google Cloud Partner. Senior engineers, staged migrations, managed GCP and help checking Google migration incentives. Free consultation.",
    eyebrow: "Google Cloud Partner",
    headline: "Move to Google Cloud with",
    highlight: "an official partner beside you.",
    subheadline:
      "Senior engineers plan, migrate and run your workloads on Google Cloud: secure landing zone, staged cut-over, cost controls and 24/7 support. We'll also check if your migration qualifies for Google incentives.",
    bullets: [
      "Google Cloud migration & landing zone",
      "GKE, Cloud Run & BigQuery expertise",
      "Cost optimization & budgets from day one",
      "Help applying for Google migration incentives",
    ],
    priceFrom: "Cloud assessments from $2,000 · Migrations from $5,500",
    benefits: [
      { title: "A Google Cloud Partner", desc: "Work with a partner that knows Google Cloud's products, programs and best practices, not a generalist learning on your budget." },
      { title: "Migration incentives checked", desc: "Eligible migrations may qualify for Google programs like RaMP, which can include credits and partner services funding. We check during your free consultation." },
      { title: "Global by default", desc: "Google Cloud runs regions across the Americas, Europe, the Middle East, Asia-Pacific and Africa, so we place your workloads close to your customers, wherever they are." },
    ],
    faq: [
      { q: "Is EGO Web Services a Google Cloud Partner?", a: "Yes. We're a Google Cloud Partner providing consulting, migration and managed Google Cloud services to businesses worldwide." },
      { q: "Can Google fund part of my migration?", a: "Some migrations may qualify for Google Cloud programs such as RaMP. Eligibility and amounts depend on your workloads and Google's approval. We'll check during your consultation." },
      ...commonFaq,
    ],
    image: "/images/server-room.jpg",
    imageAlt: "Cloud data center infrastructure",
  },
  {
    slug: "cloud-consulting",
    serviceId: "consulting",
    metaTitle: "Cloud Consulting & Migration: GCP, AWS, Azure",
    metaDescription:
      "Google Cloud Partner. Senior engineers plan and run your migration to Google Cloud, AWS or Azure and cut cloud waste. Assessments from $2,000. Free consultation.",
    eyebrow: "Google Cloud Partner · Cloud Migration",
    headline: "Move to the cloud",
    highlight: "without the downtime or the jargon.",
    subheadline:
      "As a Google Cloud Partner that also delivers on AWS and Azure, we audit your infrastructure, recommend the right platform, and migrate it properly, with security, backups and a clear roadmap your team can follow.",
    bullets: [
      "Cloud architecture & migration planning",
      "Infrastructure, security & cost audits",
      "Backup & disaster-recovery protocols",
      "CTO-level advice without a full-time hire",
    ],
    priceFrom: "Cloud assessments from $2,000 · Migrations from $5,500",
    benefits: [
      { title: "A plan before any change", desc: "We review your current setup first and hand you a written migration plan, so nothing moves until you know the cost, risk and timeline." },
      { title: "Engineers, not salespeople", desc: "Your project is run by the senior engineers doing the work, explaining every decision in plain English." },
      { title: "Supported after go-live", desc: "We train your staff and stay on for hosting, monitoring and 24/7 support if you need it." },
    ],
    faq: [
      { q: "Which cloud platforms do you work with?", a: "We're a Google Cloud Partner and also deliver on AWS and Microsoft Azure, including hybrid and multi-cloud setups. We recommend the platform that fits each workload and budget." },
      { q: "Will my systems go down during migration?", a: "Migrations are planned to avoid downtime: we stage, test and cut over in controlled steps with a rollback plan and backups in place." },
      ...commonFaq,
    ],
    image: "/images/server-room.jpg",
    imageAlt: "Server racks in a data center",
  },
  {
    slug: "managed-hosting",
    serviceId: "hosting",
    metaTitle: "Managed Business Hosting from $9/mo",
    metaDescription:
      "Fast, secure managed hosting with daily backups, DDoS protection and 24/7 monitoring by senior engineers. Plans from $9/mo, VPS from $45/mo.",
    eyebrow: "Managed Enterprise Hosting",
    headline: "Hosting that stays up,",
    highlight: "stays fast and stays secure.",
    subheadline:
      "Business-critical hosting managed by senior engineers: 24/7 monitoring, automated daily backups and DDoS protection, from a $9/mo site to dedicated servers and custom cloud.",
    bullets: [
      "Built for 99.99% uptime, monitored 24/7",
      "Automated daily backups & free SSL",
      "DDoS protection & global CDN",
      "24/7 infrastructure monitoring & support",
    ],
    priceFrom: "Hosting from $9/mo · VPS from $45/mo · Dedicated from $150/mo",
    benefits: [
      { title: "Real people on call", desc: "Managed hosting clients get 24/7 support from the engineers who run the infrastructure, not a ticket queue." },
      { title: "Room to grow", desc: "Start small and move to VPS, dedicated or multi-region cloud as you grow, without rebuilding." },
      { title: "Migration handled", desc: "Moving from another host? Tell us where you are now and we'll plan the move with you." },
    ],
    faq: [
      { q: "Can you move my existing website?", a: "Yes. Tell us where it's hosted now and we'll include the migration in your quote." },
      { q: "What's the difference between Shared, VPS and Dedicated?", a: "Shared hosting (from $9/mo) suits business websites, blogs and small shops. A VPS (from $45/mo) gives you guaranteed CPU and RAM plus root access for busier sites and apps. A dedicated server (from $150/mo) is a whole physical machine for maximum performance and privacy. Each range has three plans and a custom option." },
      { q: "Can I pay yearly?", a: "Yes. Every plan can be paid monthly or yearly. Yearly costs 10 months' price, so you get 2 months free." },
      { q: "Where are your servers?", a: "You choose the data center at checkout: United States, Europe or the Middle East (Gulf). We'll recommend the closest one to your customers if you're not sure." },
      { q: "Which control panel do I get?", a: "Shared plans come with cPanel. VPS and Dedicated plans come with your choice of cPanel/WHM or Plesk, or no panel with full root/SSH access." },
      { q: "Can I upgrade later?", a: "Yes. Move up a plan, or from shared to VPS or dedicated, at any time. We handle the move for you." },
      { q: "Is business email included?", a: "Yes. Every hosting plan includes email accounts on your own domain, so you don't need a separate email provider." },
      ...commonFaq,
    ],
    image: "/images/server-room.jpg",
    imageAlt: "Server racks in a data center",
  },
  {
    slug: "web-development",
    serviceId: "web-dev",
    metaTitle: "Custom Website & Web App Development",
    metaDescription:
      "Fast, secure websites and web apps built by senior developers. Starter websites from $1,500, business apps from $4,000. Free, fixed-price quote.",
    eyebrow: "Web Development",
    headline: "A website that wins you customers,",
    highlight: "built to last.",
    subheadline:
      "Senior developers build fast, secure, mobile-first websites and web apps with clear fixed pricing, then host and support them so they keep performing.",
    bullets: [
      "Custom websites & web applications",
      "E-commerce & payment integration",
      "CMS so you can edit your own content",
      "Speed, SEO & conversion built in",
    ],
    priceFrom: "Websites from $1,500 · Web apps from $4,000 · E-commerce from $8,500",
    benefits: [
      { title: "Fixed price, no surprises", desc: "You get a fixed quote for your exact scope before we start. What we quote is what you pay." },
      { title: "Senior developers only", desc: "No hand-off to juniors. The people you meet are the people who build your site." },
      { title: "Launch is not the end", desc: "We can host, maintain and support what we build, so your site stays fast and secure." },
    ],
    faq: [
      { q: "How long does a website take?", a: "A typical website takes 2–4 weeks and a web application 6–10 weeks. Your proposal confirms the exact timeline for your scope before any work starts." },
      { q: "Will I be able to update the site myself?", a: "Yes. We can build on a content management system so your team can edit pages without a developer." },
      ...commonFaq,
    ],
    image: "/images/hero-office.jpg",
    imageAlt: "EGO Web Services team collaborating on a project",
  },
  {
    slug: "mobile-app-development",
    serviceId: "mobile",
    metaTitle: "iOS & Android App Development",
    metaDescription:
      "Native and cross-platform iOS & Android apps by senior engineers, from MVP to scale. MVP apps from $6,000. Get a free, fixed-price quote.",
    eyebrow: "Mobile App Development",
    headline: "Turn your app idea into",
    highlight: "a product people use.",
    subheadline:
      "Senior engineers design and build iOS and Android apps, from a lean MVP to a scalable platform, backed by secure cloud infrastructure and ongoing support.",
    bullets: [
      "iOS & Android, native or cross-platform",
      "UI/UX design built for real users",
      "Secure backend & cloud database",
      "App Store submission & maintenance",
    ],
    priceFrom: "MVP apps from $6,000 · Professional apps from $15,000",
    benefits: [
      { title: "Start lean", desc: "Launch an MVP with the essential features first, then grow it based on what your users actually do." },
      { title: "Built for scale", desc: "The backend and infrastructure come from the same team that runs enterprise hosting." },
      { title: "Through the App Store", desc: "We handle submission and stay on for updates and maintenance." },
    ],
    faq: [
      { q: "Should I build native or cross-platform?", a: "Cross-platform gets you on iOS and Android faster and for less; native suits apps that need maximum performance or deep device features. We'll recommend what fits." },
      { q: "How long does it take to build an app?", a: "A typical MVP app takes 8–12 weeks from design to App Store submission. Larger apps are planned in phases, and your proposal sets out the timeline before work starts." },
      ...commonFaq,
    ],
    image: "/images/hero-office.jpg",
    imageAlt: "EGO Web Services team collaborating on a project",
    stagesNote: "A typical MVP app takes 8–12 weeks from design to App Store submission.",
    stages: [
      { title: "Discovery & scope", desc: "We turn your idea into a clear feature list, user flows and a platform recommendation: iOS, Android or both.", get: "A written scope, timeline and fixed quote" },
      { title: "UI/UX design", desc: "We design the key screens and refine them with you before any code is written.", get: "Approved designs for your app's screens" },
      { title: "Build", desc: "We build the app and its secure backend and cloud database, and keep you updated as features are completed.", get: "Your iOS and/or Android app and its backend" },
      { title: "Testing & launch", desc: "We test on real devices, fix what we find and handle the App Store and Google Play submission.", get: "Your app published in the stores" },
      { title: "Support & updates", desc: "After launch we stay on for fixes, updates and maintenance as your users and features grow.", get: "Ongoing maintenance from the team that built it" },
    ],
  },
  {
    slug: "branding",
    serviceId: "branding",
    metaTitle: "Brand Identity & Logo Design",
    metaDescription:
      "Professional logo, brand identity and UI design that builds trust. Logo design from $950, complete brand from $2,800. Free quote.",
    eyebrow: "Branding & Design",
    headline: "A brand that looks as good",
    highlight: "as the work you do.",
    subheadline:
      "Logo, visual identity and design systems that make your business look established and trustworthy, across your website, social and print.",
    bullets: [
      "Logo & brand identity design",
      "Brand colors, typography & guidelines",
      "Website & UI design",
      "Social & marketing collateral",
    ],
    priceFrom: "Logo design from $950 · Complete brand from $2,800",
    benefits: [
      { title: "Concepts to choose from", desc: "Logo projects include multiple concepts, so you pick a direction rather than settle for one." },
      { title: "Everything you need to use it", desc: "High-res files, colors and a typography guide so your brand stays consistent everywhere." },
      { title: "Design that ships", desc: "The same team can build your website and apps, so the brand carries through." },
    ],
    faq: [
      { q: "How long does a logo or brand identity take?", a: "A logo typically takes 1–2 weeks and a complete brand identity 3–4 weeks. Your proposal confirms the timeline before we start." },
      { q: "What do I receive at the end?", a: "Logo projects include high-resolution files, your brand colors and a typography guide. The Complete Brand package adds a full design system, stationery kit, social media guide and brand story." },
      { q: "Can you also design or build my website?", a: "Yes. The same team builds websites and apps, so your new brand carries through to every page and screen." },
      ...commonFaq,
    ],
    image: "/images/consulting.jpg",
    imageAlt: "Designers reviewing brand work",
    team: "a senior designer",
    deliverStep: "Senior designers present your concepts, refine them with you and hand over every file.",
    techTrust: false,
  },
  {
    slug: "digital-marketing",
    serviceId: "marketing",
    metaTitle: "Digital Marketing, SEO & PPC",
    metaDescription:
      "Data-driven SEO, PPC and social campaigns focused on leads and revenue, not vanity metrics. Plans from $1,200/mo. Free strategy call.",
    eyebrow: "Digital Marketing",
    headline: "Marketing measured in",
    highlight: "leads, not likes.",
    subheadline:
      "SEO, paid ads, content and social campaigns run by a technical team that tracks what turns into revenue, and reports it to you in plain English.",
    bullets: [
      "SEO & technical SEO audits",
      "PPC & paid social management",
      "Content strategy & creation",
      "Conversion optimization & reporting",
    ],
    priceFrom: "Plans from $1,200/mo · Month-to-month, no long-term contract",
    benefits: [
      { title: "Tracked to the lead", desc: "We set up conversion tracking first, so every dollar is tied to inquiries and sales." },
      { title: "Technical by default", desc: "Site speed, tracking and landing pages are handled by engineers, not outsourced." },
      { title: "Clear monthly reporting", desc: "You see what was done, what it cost and what it produced." },
    ],
    faq: [
      { q: "Is ad spend included in the monthly fee?", a: "No. Your plan covers strategy, setup and management. Ad spend is paid directly to the ad platforms (such as Google or Meta) from your own account, so you always see and control it." },
      { q: "Is there a long-term contract?", a: "No. Plans are month-to-month, so you stay because it's working, not because a contract says so." },
      { q: "How do I know it's working?", a: "We set up conversion tracking before campaigns go live and send a clear monthly report showing what was done, what it cost and the leads and sales it produced." },
      ...commonFaq,
    ],
    image: "/images/consulting.jpg",
    imageAlt: "Marketing team reviewing campaign results",
    team: "a senior marketing strategist",
    deliverStep: "We set up tracking, launch your campaigns and report results every month.",
    techTrust: false,
  },
];

/**
 * Indexable service pages on the main site that reuse a landing page's copy
 * (with the normal navigation, plus proof and free offers). The /lp/ versions
 * stay noindex for ads.
 */
export interface ServicePageExtra {
  path: string;
  /** Portfolio project tags that count as proof for this service. */
  proofTags: string[];
  /** Free offer to show, if any. */
  offer?: { href: string; title: string; desc: string };
  guide?: { href: string; label: string };
}
export const SERVICE_PAGES: Record<string, ServicePageExtra> = {
  "managed-hosting": {
    path: "/hosting",
    proofTags: [],
    offer: { href: "/free-website-check", title: "Is your current host slowing you down?", desc: "Get a free speed, SEO and mobile check of your site before you move." },
    guide: { href: "/blog/shared-vs-vps-vs-dedicated-hosting", label: "Shared vs VPS vs dedicated hosting: which do you need?" },
  },
  "web-development": {
    path: "/web-development",
    proofTags: ["Website"],
    offer: { href: "/free-website-check", title: "Already have a website?", desc: "Get a free speed, SEO and mobile check with the top fixes in priority order." },
  },
  "mobile-app-development": { path: "/mobile-app-development", proofTags: [] },
  branding: { path: "/branding-design", proofTags: ["Branding", "Design"] },
  "digital-marketing": {
    path: "/digital-marketing",
    proofTags: ["Marketing"],
    offer: { href: "/free-website-check", title: "Start with a free website check", desc: "See what's holding your site back in Google and with visitors, free." },
  },
};
export const servicePageSlug = (path: string) => Object.keys(SERVICE_PAGES).find((k) => SERVICE_PAGES[k].path === path);

export function getLanding(slug: string) {
  return LANDING_PAGES.find((p) => p.slug === slug);
}
