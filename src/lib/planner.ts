/**
 * "Design my cloud" planner: turns five answers into a reference architecture
 * on Google Cloud, AWS or Azure, a suggested region and a rough monthly range.
 * The ranges are planning estimates, not quotes (the page says so).
 */

export type Workload = "website" | "app" | "data" | "business";
export type Scale = "s" | "m" | "l" | "xl";
export type Region = "na" | "eu" | "gulf" | "global";
export type CloudId = "gcp" | "aws" | "azure";
export type Priority = "cost" | "uptime" | "speed" | "security";

export interface Answers {
  workload: Workload;
  scale: Scale;
  region: Region;
  cloud: CloudId | "unsure";
  priority: Priority;
}

export const QUESTIONS = [
  {
    id: "workload", q: "What do you want to run?",
    options: [
      { v: "website", t: "Website or online store", d: "Marketing site, WordPress, Shopify-style store" },
      { v: "app", t: "Web or mobile app", d: "Logins, user data, an API behind a mobile app" },
      { v: "data", t: "Data & analytics", d: "Dashboards, reporting, AI on your business data" },
      { v: "business", t: "Business systems", d: "ERP, file servers, internal tools, Windows apps" },
    ],
  },
  {
    id: "scale", q: "How busy will it be?",
    options: [
      { v: "s", t: "Getting started", d: "Under 10,000 visits or users a month" },
      { v: "m", t: "Growing", d: "10,000 – 100,000 a month" },
      { v: "l", t: "Established", d: "100,000 – 1 million a month" },
      { v: "xl", t: "High scale", d: "Over 1 million a month" },
    ],
  },
  {
    id: "region", q: "Where are most of your customers?",
    options: [
      { v: "na", t: "North America", d: "US and Canada" },
      { v: "eu", t: "Europe & UK", d: "" },
      { v: "gulf", t: "Gulf region", d: "Saudi Arabia, UAE, Qatar and neighbours" },
      { v: "global", t: "All over the world", d: "" },
    ],
  },
  {
    id: "cloud", q: "Which cloud do you prefer?",
    options: [
      { v: "gcp", t: "Google Cloud", d: "" },
      { v: "aws", t: "AWS", d: "" },
      { v: "azure", t: "Microsoft Azure", d: "" },
      { v: "unsure", t: "Not sure yet", d: "We'll suggest one" },
    ],
  },
  {
    id: "priority", q: "What matters most?",
    options: [
      { v: "cost", t: "Keeping costs low", d: "" },
      { v: "uptime", t: "Never going down", d: "High availability" },
      { v: "speed", t: "Launching fast", d: "Managed services, less to run" },
      { v: "security", t: "Security & compliance", d: "Customer data, audits, regulations" },
    ],
  },
] as const;

export const CLOUD_NAMES: Record<CloudId, string> = { gcp: "Google Cloud", aws: "AWS", azure: "Microsoft Azure" };

type Names = Record<CloudId, string>;
const N = (gcp: string, aws: string, azure: string): Names => ({ gcp, aws, azure });

const REGIONS: Record<Region, Names> = {
  na: N("Iowa (us-central1) or South Carolina (us-east1)", "N. Virginia (us-east-1)", "East US"),
  eu: N("Belgium (europe-west1) or London (europe-west2)", "Ireland (eu-west-1) or London (eu-west-2)", "West Europe or UK South"),
  gulf: N("Dammam (me-central2) or Doha (me-central1)", "UAE (me-central-1) or Bahrain (me-south-1)", "UAE North or Qatar Central"),
  global: N("A primary region near most users, plus Google's global load balancer and CDN", "A primary region near most users, plus CloudFront at the edge", "A primary region near most users, plus Azure Front Door at the edge"),
};

export interface Layer {
  title: string;
  service: string;
  why: string;
}

export interface Plan {
  cloud: CloudId;
  cloudReason: string;
  region: string;
  layers: Layer[];
  highAvailability: boolean;
  monthly: [number, number | null];
  extras: string[];
  nextStep: { label: string; href: string; text: string };
}

const BASE_COST: Record<Scale, [number, number | null]> = { s: [40, 200], m: [200, 800], l: [800, 3000], xl: [3000, null] };

export function buildPlan(a: Answers): Plan {
  const cloud: CloudId = a.cloud === "unsure" ? (a.workload === "business" ? "azure" : "gcp") : a.cloud;
  const cloudReason =
    a.cloud !== "unsure"
      ? `You prefer ${CLOUD_NAMES[cloud]}, so the plan uses its native services.`
      : cloud === "azure"
        ? "Business systems often run on Microsoft software, and Azure makes Windows and Microsoft licences simplest."
        : "With no strong preference we suggest Google Cloud: simple managed services, strong data and AI tools, and we're a Google Cloud Partner, which can unlock migration funding.";
  const big = a.scale === "l" || a.scale === "xl";
  const ha = a.priority === "uptime" || big;
  const k8s = a.scale === "xl" || (a.workload === "app" && a.scale === "l");

  const layers: Layer[] = [];
  const add = (title: string, names: Names, why: string) => layers.push({ title, service: names[cloud], why });

  add("Edge & protection", N("Cloud CDN + Cloud Armor", "CloudFront + AWS WAF", "Azure Front Door + WAF"), "Caches pages close to visitors and blocks attacks before they reach your servers.");
  if (a.workload !== "business") add("Load balancing", N("Cloud Load Balancing", "Application Load Balancer", "Azure Application Gateway"), "Spreads traffic and gives you free, auto-renewing SSL certificates.");

  if (a.workload === "business") {
    add("Servers", N("Compute Engine VMs", "EC2 instances", "Azure Virtual Machines"), "Runs your existing business software as it is today, with no rewrite.");
    add("Secure access", N("Cloud VPN or Interconnect + Identity-Aware Proxy", "Site-to-Site VPN + IAM Identity Center", "VPN Gateway + Microsoft Entra ID"), "Staff connect safely from the office or home; no servers exposed to the internet.");
    add("Files & databases", N("Filestore + Cloud SQL", "FSx + RDS", "Azure Files + Azure SQL"), "Shared drives and databases, fully managed and backed up.");
  } else if (a.workload === "data") {
    add("Data pipeline", N("Dataflow or scheduled jobs", "AWS Glue", "Azure Data Factory"), "Pulls data from your apps, CRM and spreadsheets on a schedule.");
    add("Data warehouse", N("BigQuery", "Amazon Redshift or Athena", "Azure Synapse Analytics"), "Stores all your data in one place and answers questions in seconds.");
    add("Dashboards & AI", N("Looker Studio + Vertex AI", "QuickSight + Amazon Bedrock", "Power BI + Azure OpenAI"), "Reports your team actually opens, and AI on your own data.");
  } else {
    add(
      "Application",
      k8s
        ? N("Google Kubernetes Engine (GKE)", "Amazon EKS", "Azure Kubernetes Service (AKS)")
        : a.workload === "website" && a.scale === "s"
          ? N("Cloud Run", "AWS App Runner or Lightsail", "Azure App Service")
          : N("Cloud Run", "ECS on Fargate", "Azure Container Apps"),
      k8s ? "Runs many services at high scale, with autoscaling and zero-downtime releases." : "Runs your site or app in containers that scale up with traffic and down to save money.",
    );
    add(
      "Database",
      a.workload === "app" ? N("Cloud SQL (PostgreSQL) + Firestore", "Amazon RDS (PostgreSQL) + DynamoDB", "Azure Database for PostgreSQL + Cosmos DB") : N("Cloud SQL (MySQL or PostgreSQL)", "Amazon RDS (MySQL or PostgreSQL)", "Azure Database for MySQL or PostgreSQL"),
      ha ? "Managed database with a standby copy in a second zone, so a failure doesn't take you offline." : "Managed database with automatic backups and updates.",
    );
    add("Files & media", N("Cloud Storage", "Amazon S3", "Azure Blob Storage"), "Images, uploads and backups, served fast through the CDN.");
  }
  add("Monitoring & alerts", N("Cloud Monitoring + Logging", "Amazon CloudWatch", "Azure Monitor"), "Uptime checks, error alerts and budget alerts from day one.");
  if (a.priority === "security" || a.workload === "app" || a.workload === "business")
    add("Security & secrets", N("Secret Manager + Security Command Center", "Secrets Manager + Security Hub", "Key Vault + Defender for Cloud"), "Keeps passwords and keys out of code and flags risky settings automatically.");

  let [lo, hi] = BASE_COST[a.scale];
  const f = (ha ? 1.4 : 1) * (a.workload === "data" ? 1.2 : 1) * (a.workload === "business" ? 1.3 : 1) * (a.region === "global" ? 1.3 : 1) * (a.priority === "cost" ? 0.85 : 1);
  lo = Math.round((lo * f) / 10) * 10;
  hi = hi === null ? null : Math.round((hi * f) / 10) * 10;

  const extras: string[] = [];
  if (ha) extras.push("Run across two or more zones so one data-centre problem doesn't take you down.");
  if (a.priority === "cost") extras.push(cloud === "gcp" ? "Use committed use discounts once usage is steady." : cloud === "aws" ? "Use Savings Plans once usage is steady." : "Use reservations or savings plans once usage is steady.");
  if (a.region === "gulf") extras.push("Keep customer data in an in-region data centre to help with local data-residency rules.");
  if (a.priority === "security") extras.push("Turn on audit logs, least-privilege access and encryption keys you control.");
  if (a.priority === "speed") extras.push("Use managed services everywhere so there are no servers to patch.");
  extras.push("Set budget alerts on day one so there are no surprise bills.");

  const nextStep =
    a.workload === "business" || a.scale === "l" || a.scale === "xl"
      ? { label: "Cloud Readiness Assessment", href: "/contact?service=consulting", text: "A senior architect maps your systems, confirms this design and gives you a fixed migration plan and quote." }
      : { label: "Free consultation", href: "/contact?service=consulting", text: "A 30-minute call with a cloud architect to check this design against your real needs, free and with no obligation." };

  return { cloud, cloudReason, region: REGIONS[a.region][cloud], layers, highAvailability: ha, monthly: [lo, hi], extras, nextStep };
}

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const rangeText = ([lo, hi]: [number, number | null]) => (hi === null ? `${money(lo)}+ / month` : `${money(lo)} – ${money(hi)} / month`);

/** Plain-text summary sent with the lead so the team sees the same plan. */
export function planSummary(a: Answers, p: Plan) {
  const label = (id: string, v: string) => QUESTIONS.find((q) => q.id === id)?.options.find((o) => o.v === v)?.t || v;
  return [
    "Design my cloud: plan request",
    `Workload: ${label("workload", a.workload)} · Scale: ${label("scale", a.scale)} · Customers: ${label("region", a.region)}`,
    `Preferred cloud: ${label("cloud", a.cloud)} · Priority: ${label("priority", a.priority)}`,
    `Suggested: ${CLOUD_NAMES[p.cloud]}, region ${p.region}${p.highAvailability ? ", multi-zone" : ""}`,
    ...p.layers.map((l) => `- ${l.title}: ${l.service}`),
    `Rough monthly range shown: ${rangeText(p.monthly)}`,
  ].join("\n");
}
