/**
 * Cloud bill check: reads a billing CSV in the browser (nothing is uploaded)
 * and groups the spend by service with practical places to look for savings.
 *
 * Works with:
 *  - Google Cloud billing reports / exports (a "Service description" or "Service" column + a cost column)
 *  - Azure cost analysis exports ("ServiceName" / "Service name" + "Cost")
 *  - AWS Cost Explorer CSV (one column per service, ending in "($)") or any service + cost table
 */

export interface BillLine { service: string; cost: number }
export interface BillResult { cloud: "Google Cloud" | "AWS" | "Azure" | "Unknown"; total: number; lines: BillLine[] }

/** Minimal CSV parser with quoted-field support. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === "," || c === ";" || c === "\t") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

const num = (s: string) => {
  const n = Number(String(s).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

function guessCloud(names: string[]): BillResult["cloud"] {
  const all = names.join(" ").toLowerCase();
  if (/compute engine|bigquery|cloud run|cloud storage|kubernetes engine|cloud sql/.test(all)) return "Google Cloud";
  if (/ec2|amazon|aws|s3|rds|cloudfront|lambda/.test(all)) return "AWS";
  if (/virtual machines|azure|app service|blob|cosmos/.test(all)) return "Azure";
  return "Unknown";
}

export function analyseBill(text: string): BillResult | null {
  const rows = parseCsv(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) return null;
  // Find the header row (first row with a service-like column).
  const hIdx = rows.findIndex((r) => r.some((c) => /service/i.test(c)));
  const header = (hIdx >= 0 ? rows[hIdx] : rows[0]).map((c) => c.trim());
  const body = rows.slice((hIdx >= 0 ? hIdx : 0) + 1);
  const totals = new Map<string, number>();

  const costCols = header.map((h, i) => ({ h, i })).filter(({ h }) => /\(\$\)$/.test(h) && !/total/i.test(h));
  if (costCols.length >= 2) {
    // AWS Cost Explorer: one column per service.
    for (const r of body) {
      if (/total/i.test(r[0] || "")) continue;
      for (const { h, i } of costCols) totals.set(h.replace(/\(\$\)$/, "").trim(), (totals.get(h.replace(/\(\$\)$/, "").trim()) || 0) + num(r[i] || ""));
    }
  } else {
    const find = (re: RegExp) => header.findIndex((h) => re.test(h));
    let s = find(/^service( description| name)?$|^servicename$|^product( name)?$/i);
    if (s < 0) s = find(/service/i);
    let c = find(/^(cost|costs|unrounded cost|cost \(.*\)|cost in billing currency|pretaxcost|amount|total cost|subtotal)/i);
    if (c < 0) c = find(/cost|amount/i);
    if (s < 0 || c < 0) return null;
    for (const r of body) {
      const name = (r[s] || "").trim();
      if (!name || /^total/i.test(name)) continue;
      totals.set(name, (totals.get(name) || 0) + num(r[c] || ""));
    }
  }

  const lines = [...totals.entries()].map(([service, cost]) => ({ service, cost: Math.round(cost * 100) / 100 })).filter((l) => l.cost > 0).sort((a, b) => b.cost - a.cost);
  if (!lines.length) return null;
  return { cloud: guessCloud(lines.map((l) => l.service)), total: Math.round(lines.reduce((s, l) => s + l.cost, 0) * 100) / 100, lines };
}

/** Where engineers usually find savings for each kind of service. */
const TIPS: { re: RegExp; area: string; tips: string[] }[] = [
  { re: /compute engine|ec2|virtual machine|lightsail|instance/i, area: "Servers", tips: ["Right-size servers that sit mostly idle.", "Switch steady workloads to committed use discounts, Savings Plans or reservations.", "Turn development servers off at night and at weekends."] },
  { re: /kubernetes|gke|eks|aks|container/i, area: "Kubernetes & containers", tips: ["Turn on cluster autoscaling so idle nodes shut down.", "Use spot or preemptible nodes for batch and non-critical work.", "Check CPU and memory requests: oversized requests waste whole nodes."] },
  { re: /sql|rds|database|cosmos|spanner|aurora|dynamo|firestore|memorystore|elasticache/i, area: "Databases", tips: ["Right-size database instances to real peak load.", "Stop or shrink test databases outside working hours.", "Commit to steady production databases for a discount."] },
  { re: /storage|s3|blob|filestore|ebs|snapshot|backup/i, area: "Storage", tips: ["Move old data to colder storage classes with lifecycle rules.", "Delete orphaned disks and snapshots nobody uses.", "Check how long backups are kept."] },
  { re: /network|egress|data transfer|cdn|cloudfront|load balanc|nat|interconnect|bandwidth/i, area: "Network", tips: ["Serve images and files through a CDN to cut egress.", "Keep traffic between services in the same region.", "Check NAT gateway and cross-zone traffic."] },
  { re: /logging|monitoring|cloudwatch|log analytics|operations/i, area: "Logging & monitoring", tips: ["Shorten log retention and exclude noisy debug logs.", "Sample high-volume logs instead of keeping every line."] },
  { re: /bigquery|redshift|athena|synapse|analytics|dataflow|glue/i, area: "Data & analytics", tips: ["Partition and cluster big tables so queries scan less.", "Use flat-rate or capacity pricing once query spend is steady."] },
  { re: /support/i, area: "Support plan", tips: ["Check the support plan matches what you actually use."] },
];

export function tipsFor(lines: BillLine[]) {
  const out: { area: string; cost: number; services: string[]; tips: string[] }[] = [];
  for (const l of lines) {
    const t = TIPS.find((x) => x.re.test(l.service));
    const area = t?.area || "Other services";
    let g = out.find((x) => x.area === area);
    if (!g) { g = { area, cost: 0, services: [], tips: t?.tips || ["Check whether this service is still needed and sized correctly."] }; out.push(g); }
    g.cost += l.cost;
    g.services.push(l.service);
  }
  return out.sort((a, b) => b.cost - a.cost);
}

/** A small sample bill so visitors can try the tool without their own file. */
export const SAMPLE_CSV = `Service description,Cost (USD)
Compute Engine,1840.22
Cloud SQL,712.40
Kubernetes Engine,655.10
Cloud Storage,318.75
Networking,296.30
Cloud Logging,121.90
BigQuery,88.15
Cloud Run,42.60`;
