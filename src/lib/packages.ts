/**
 * Service packages and prices: the single source for the Pricing page, the
 * project estimator, the cloud/landing pages AND the lead automation in /api.
 * Keep this file free of React and "@/" imports (the /api functions use it).
 *
 * `checkout` marks a fixed-price package: the automation emails the client a
 * Stripe payment link for it straight away. Packages without `checkout`
 * ("start" prices and Custom) go through the AI-draft + approval flow in Slack.
 */
export interface PackageCheckout {
  mode: "payment" | "subscription";
  amountCents: number;
  interval?: "month" | "year";
}
export type HostingGroup = "shared" | "vps" | "dedicated" | "cloud" | "sprint";
export interface Package {
  name: string;
  /** Hosting only: which plan family the package belongs to. */
  group?: HostingGroup;
  /** Full spec sheet rows, [label, value]. */
  specs?: [string, string][];
  /** Subscription can also be paid yearly (10 x monthly: 2 months free). */
  yearly?: boolean;
  /** Fixed-price cloud packages: delivery time shown on the card. */
  delivery?: string;
  /** Short line under the name. */
  tagline?: string;
  price: string;
  billing: string;
  features: string[];
  recommended?: boolean;
  checkout?: PackageCheckout;
}
export interface PackageService {
  id: string;
  title: string;
  description: string;
  packages: Package[];
}

export const PACKAGE_SERVICES: PackageService[] = [
  {
    id: 'consulting',
    title: 'Cloud Consulting & Migration',
    description: 'Google Cloud Partner. Assessments, migrations and managed cloud on Google Cloud, AWS and Microsoft Azure, delivered by experts.',
    packages: [
      { name: 'Cloud Readiness Assessment', price: '$2,000', billing: ' flat', checkout: { mode: 'payment', amountCents: 200000 }, features: ['Infrastructure & Security Review', 'Cost Estimate (GCP / AWS / Azure)', 'Recommended Target Platform', 'Written Migration Roadmap'] },
      { name: 'Cloud Migration', price: '$5,500', billing: ' start', features: ['Secure Landing Zone Setup', 'Staged Workload Migration', 'Backup & Disaster Recovery', 'Staff Training & Handover'], recommended: true },
      { name: 'Managed Cloud & IT', price: '$9,000', billing: ' start', features: ['24/7 Monitoring & Support', 'Cost Optimization (FinOps)', 'Security Hardening', 'CTO-level Advisory'] },
      { name: 'Enterprise & Multi-Cloud', price: 'Custom', billing: '', features: ['Multi-Cloud Architecture', 'Kubernetes (GKE / EKS / AKS)', 'Compliance & Governance', 'Long-term Roadmap'] },
      // Fixed-price cloud packages (buy online). Google Cloud, AWS or Azure.
      { name: 'Security Health Check', group: 'sprint', price: '$1,200', billing: ' flat', delivery: '5 business days', tagline: 'Find and fix the risky settings', checkout: { mode: 'payment', amountCents: 120000 },
        features: ['Access, roles & MFA review', 'Scan for risky settings & open ports', 'Backup and logging check', 'Written fix plan with priorities', '1-hour results call'] },
      { name: 'Cost Optimization Sprint', group: 'sprint', price: '$1,500', billing: ' flat', delivery: '2 weeks', tagline: 'Cut the bill, keep the performance', recommended: true, checkout: { mode: 'payment', amountCents: 150000 },
        features: ['Right-sizing & idle resource clean-up', 'Committed-use, Savings Plan or reservation advice', 'Savings applied for you, with your approval', 'Budgets & cost alerts set up', 'Before/after savings report'] },
      { name: 'Disaster Recovery Setup', group: 'sprint', price: '$3,500', billing: ' flat', delivery: '2–3 weeks', tagline: 'Come back fast when things break', checkout: { mode: 'payment', amountCents: 350000 },
        features: ['Automated, encrypted backups', 'Standby in a second region or zone', 'Recovery time & data loss targets agreed', 'Tested restore drill', 'Written recovery runbook'] },
      { name: 'Kubernetes Launch', group: 'sprint', price: '$4,900', billing: ' flat', delivery: '3–4 weeks', tagline: 'A production-ready cluster, done right', checkout: { mode: 'payment', amountCents: 490000 },
        features: ['GKE, EKS or AKS cluster with autoscaling', 'CI/CD pipeline for your app', 'Infrastructure as code (Terraform)', 'Monitoring, logging & alerts', 'Handover session & documentation'] }
    ]
  },
  {
    id: 'hosting',
    title: 'Enterprise Hosting',
    description: 'Managed Shared, VPS and Dedicated hosting in the United States, Europe and the Middle East, monitored 24/7 by experts.',
    packages: [
      // Shared hosting (cPanel)
      { name: 'Shared Starter', group: 'shared', price: '$9', billing: '/mo', yearly: true, checkout: { mode: 'subscription', amountCents: 900, interval: 'month' }, features: ['1 website', '10GB NVMe storage', '5 email accounts', 'Free SSL & weekly backups'],
        specs: [['Websites', '1'], ['NVMe storage', '10GB'], ['Email accounts', '5'], ['Bandwidth', '100GB / month'], ['Databases', '2 MySQL'], ['Backups', 'Weekly, kept 4 weeks'], ['Control panel', 'cPanel'], ['Staging site', '—'], ['Support', '24/7 tickets']] },
      { name: 'Shared Business', group: 'shared', price: '$19', billing: '/mo', yearly: true, recommended: true, checkout: { mode: 'subscription', amountCents: 1900, interval: 'month' }, features: ['5 websites', '50GB NVMe storage', '25 email accounts', 'Daily backups & staging site'],
        specs: [['Websites', '5'], ['NVMe storage', '50GB'], ['Email accounts', '25'], ['Bandwidth', '500GB / month'], ['Databases', '10 MySQL'], ['Backups', 'Daily, kept 14 days'], ['Control panel', 'cPanel'], ['Staging site', 'Included'], ['Support', '24/7 tickets & chat']] },
      { name: 'Shared Pro', group: 'shared', price: '$35', billing: '/mo', yearly: true, checkout: { mode: 'subscription', amountCents: 3500, interval: 'month' }, features: ['20 websites', '100GB NVMe storage', '100 email accounts', 'Daily backups & priority support'],
        specs: [['Websites', '20'], ['NVMe storage', '100GB'], ['Email accounts', '100'], ['Bandwidth', '1TB / month'], ['Databases', 'Unlimited MySQL'], ['Backups', 'Daily, kept 30 days'], ['Control panel', 'cPanel'], ['Staging site', 'Included'], ['Support', 'Priority 24/7 support']] },
      { name: 'Shared Custom', group: 'shared', price: 'Custom', billing: '', features: ['More sites, storage or email', 'Reseller hosting with WHM', 'Agency & multi-client setups', 'Tailored to your needs'] },
      // VPS (managed)
      { name: 'VPS Start', group: 'vps', price: '$45', billing: '/mo', yearly: true, checkout: { mode: 'subscription', amountCents: 4500, interval: 'month' }, features: ['2 vCPU · 4GB RAM', '80GB NVMe storage', '3TB traffic', 'cPanel/WHM or Plesk, root access'],
        specs: [['vCPU', '2 cores'], ['RAM', '4GB'], ['NVMe storage', '80GB'], ['Traffic', '3TB / month'], ['IPv4 address', '1 dedicated'], ['Control panel', 'cPanel/WHM or Plesk'], ['Root / SSH access', 'Yes'], ['Backups', 'Daily snapshots, kept 7 days'], ['Management', 'Fully managed']] },
      { name: 'VPS Growth', group: 'vps', price: '$89', billing: '/mo', yearly: true, recommended: true, checkout: { mode: 'subscription', amountCents: 8900, interval: 'month' }, features: ['4 vCPU · 8GB RAM', '160GB NVMe storage', '5TB traffic', 'cPanel/WHM or Plesk, root access'],
        specs: [['vCPU', '4 cores'], ['RAM', '8GB'], ['NVMe storage', '160GB'], ['Traffic', '5TB / month'], ['IPv4 address', '1 dedicated'], ['Control panel', 'cPanel/WHM or Plesk'], ['Root / SSH access', 'Yes'], ['Backups', 'Daily snapshots, kept 14 days'], ['Management', 'Fully managed']] },
      { name: 'VPS Scale', group: 'vps', price: '$169', billing: '/mo', yearly: true, checkout: { mode: 'subscription', amountCents: 16900, interval: 'month' }, features: ['8 vCPU · 16GB RAM', '320GB NVMe storage', '8TB traffic', 'cPanel/WHM or Plesk, root access'],
        specs: [['vCPU', '8 cores'], ['RAM', '16GB'], ['NVMe storage', '320GB'], ['Traffic', '8TB / month'], ['IPv4 address', '1 dedicated'], ['Control panel', 'cPanel/WHM or Plesk'], ['Root / SSH access', 'Yes'], ['Backups', 'Daily snapshots, kept 30 days'], ['Management', 'Fully managed, priority support']] },
      { name: 'VPS Custom', group: 'vps', price: 'Custom', billing: '', features: ['Any CPU, RAM and storage mix', 'Extra IPs & private networking', 'Load-balanced VPS clusters', 'Windows Server on request'] },
      // Dedicated servers (managed)
      { name: 'Dedicated Entry', group: 'dedicated', price: '$150', billing: '/mo', yearly: true, checkout: { mode: 'subscription', amountCents: 15000, interval: 'month' }, features: ['6-core Intel Xeon', '32GB RAM', '2 x 512GB NVMe (RAID 1)', '1Gbps port'],
        specs: [['Processor', '6-core Intel Xeon'], ['RAM', '32GB'], ['Storage', '2 x 512GB NVMe, RAID 1'], ['Network port', '1Gbps'], ['Traffic', '10TB / month'], ['IPv4 addresses', '1 (more on request)'], ['Control panel', 'cPanel/WHM or Plesk'], ['Remote management', 'IPMI / KVM console'], ['Setup', 'Typically 24–72 hours']] },
      { name: 'Dedicated Pro', group: 'dedicated', price: '$279', billing: '/mo', yearly: true, recommended: true, checkout: { mode: 'subscription', amountCents: 27900, interval: 'month' }, features: ['8-core AMD EPYC', '64GB ECC RAM', '2 x 1TB NVMe (RAID 1)', '1Gbps port'],
        specs: [['Processor', '8-core AMD EPYC'], ['RAM', '64GB ECC'], ['Storage', '2 x 1TB NVMe, RAID 1'], ['Network port', '1Gbps'], ['Traffic', '20TB / month'], ['IPv4 addresses', '1 (more on request)'], ['Control panel', 'cPanel/WHM or Plesk'], ['Remote management', 'IPMI / KVM console'], ['Setup', 'Typically 24–72 hours']] },
      { name: 'Dedicated Enterprise', group: 'dedicated', price: '$499', billing: '/mo', yearly: true, checkout: { mode: 'subscription', amountCents: 49900, interval: 'month' }, features: ['16-core AMD EPYC', '128GB ECC RAM', '2 x 2TB NVMe (RAID 1)', '10Gbps port'],
        specs: [['Processor', '16-core AMD EPYC'], ['RAM', '128GB ECC'], ['Storage', '2 x 2TB NVMe, RAID 1'], ['Network port', '10Gbps'], ['Traffic', '30TB / month'], ['IPv4 addresses', '1 (more on request)'], ['Control panel', 'cPanel/WHM or Plesk'], ['Remote management', 'IPMI / KVM console'], ['Setup', 'Typically 24–72 hours']] },
      { name: 'Dedicated Custom', group: 'dedicated', price: 'Custom', billing: '', features: ['Choose CPU, RAM, disks & RAID', 'GPU servers on request', 'Private racks & clusters', 'Hardware firewalls'] },
      // Cloud
      { name: 'Custom Cloud', group: 'cloud', price: 'Custom', billing: '', features: ['Google Cloud, AWS or Azure', 'Multi-region Clusters', 'Elastic Scaling', 'Managed Kubernetes'] }
    ]
  },
  {
    id: 'web-dev',
    title: 'Web Development',
    description: 'Custom web applications and sites built with modern frameworks for ultimate reliability and performance.',
    packages: [
      { name: 'Starter Website', price: '$1,500', billing: ' start', features: ['Professional UI/UX', '5 Core Pages', 'Contact Integration', 'Mobile Optimized'] },
      { name: 'Business Application', price: '$4,000', billing: ' start', features: ['Dynamic Web App', 'User Authentication', 'Admin Dashboard', 'Payment Integration'], recommended: true },
      { name: 'E-commerce Platform', price: '$8,500', billing: ' start', features: ['Full Shop System', 'Inventory Sync', 'Advanced Analytics', 'Customer Portals'] },
      { name: 'Custom Enterprise', price: 'Custom', billing: '', features: ['Microservices', 'Legacy Migration', 'API Development', 'High-Load Systems'] }
    ]
  },
  {
    id: 'mobile',
    title: 'Mobile Development',
    description: 'Native and cross-platform mobile solutions for iOS and Android devices, built for long-term scalability.',
    packages: [
      { name: 'MVP App', price: '$6,000', billing: ' start', features: ['Essential Features', 'Single Platform', 'Clean UI', 'Basic Integration'] },
      { name: 'Professional App', price: '$15,000', billing: ' start', features: ['Multi-platform', 'Social Integration', 'Cloud Database', 'Advanced UX'], recommended: true },
      { name: 'Scalable App', price: '$35,000', billing: ' start', features: ['Complex Logic', 'Biometrics / AR', 'Offline Support', 'Admin Dashboard'] },
      { name: 'Custom Ecosystem', price: 'Custom', billing: '', features: ['IoT / Hardware Sync', 'Internal Enterprise Apps', 'Massively Scalable', 'Full Maintenance'] }
    ]
  },
  {
    id: 'branding',
    title: 'Branding & Design',
    description: 'Strategic visual identities that define your brand and establish trust with your market.',
    packages: [
      { name: 'Logo Design', price: '$950', billing: ' flat', checkout: { mode: 'payment', amountCents: 95000 }, features: ['3 Concepts', 'High-res Exports', 'Brand Colors', 'Typography Guide'] },
      { name: 'Complete Brand', price: '$2,800', billing: ' flat', checkout: { mode: 'payment', amountCents: 280000 }, features: ['Full Design System', 'Stationery Kit', 'Social Media Guide', 'Brand Story'], recommended: true },
      { name: 'Comprehensive Strategy', price: '$5,500', billing: ' start', features: ['Market Analysis', 'Voice & Tone', 'Style Library', 'Print Assets'] },
      { name: 'Custom Corporate', price: 'Custom', billing: '', features: ['Global Brand Refresh', 'Packaging Design', 'Motion Branding', 'Full-scale UI Kits'] }
    ]
  },
  {
    id: 'marketing',
    title: 'Digital Marketing',
    description: 'Data-driven SEO, content, and campaign strategies focused on measurable ROI rather than vanity metrics.',
    packages: [
      { name: 'Social Starter', price: '$1,200', billing: '/mo', features: ['3 Platforms', '12 Posts per Month', 'Community Management', 'Monthly Report'] },
      { name: 'Growth Marketing', price: '$3,500', billing: '/mo', features: ['Social & PPC Management', 'Full SEO Audit', 'Content Creation', 'Keyword Optimization'], recommended: true },
      { name: 'Comprehensive', price: '$7,000', billing: '/mo', features: ['All Channels', 'Video Marketing', 'Influencer Outreach', 'Daily Optimization'] },
      { name: 'Custom Strategy', price: 'Custom', billing: '', features: ['Bespoke Media Buying', 'Reputation Management', 'PR Integration', 'Strategic Growth'] }
    ]
  }
];

export function findPackage(serviceId?: string | null, packageName?: string | null) {
  const service = PACKAGE_SERVICES.find((s) => s.id === serviceId);
  const name = (packageName || "").split(" · ")[0].trim();
  const pkg = service?.packages.find((p) => p.name === name);
  return { service, pkg };
}

export function serviceByLabel(label: string) {
  const l = label.toLowerCase();
  return PACKAGE_SERVICES.find((s) => s.title.toLowerCase() === l || l.startsWith(s.title.toLowerCase().split(" ")[0]));
}

/** Google Cloud-only wording for shared package lines (used on Google Cloud pages). */
const GC_FEATURE: Record<string, string> = {
  "Cost Estimate (GCP / AWS / Azure)": "Google Cloud Cost Estimate",
  "Recommended Target Platform": "Target Google Cloud Architecture",
};
export const googleCloudFeature = (f: string) => GC_FEATURE[f] ?? f;

/** Hosting plan families, in the order they're shown. */
export const HOSTING_GROUPS: { id: Exclude<HostingGroup, "cloud" | "sprint">; label: string; anchor: string; tagline: string }[] = [
  { id: "shared", label: "Shared Hosting", anchor: "shared-hosting", tagline: "Managed cPanel hosting for business websites, blogs and small shops." },
  { id: "vps", label: "VPS Hosting", anchor: "vps-hosting", tagline: "Guaranteed CPU and RAM with root access, fully managed for you." },
  { id: "dedicated", label: "Dedicated Servers", anchor: "dedicated-servers", tagline: "A whole physical server for maximum performance, privacy and control." },
];

/** Features every hosting plan includes. */
export const HOSTING_INCLUDED = ["Free SSL certificates", "DDoS protection", "24/7 monitoring", "Free migration from your current host", "Business email on your domain"];

/** Data center regions clients can choose at checkout. */
export const HOSTING_LOCATIONS = ["United States", "Europe", "Middle East (Gulf)"];

/** Yearly price: 10 x monthly (2 months free). */
export const YEARLY_MONTHS = 10;
export const yearlyCents = (p: Package) => (p.checkout ? p.checkout.amountCents * YEARLY_MONTHS : 0);
