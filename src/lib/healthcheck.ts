/**
 * Cloud health check: a 12-question self-assessment across the six areas
 * cloud architects review (the same areas as the AWS, Google Cloud and Azure
 * well-architected frameworks). Runs entirely in the browser.
 */

export type PillarId = "security" | "reliability" | "cost" | "operations" | "performance" | "data";

export const PILLARS: { id: PillarId; label: string; desc: string }[] = [
  { id: "security", label: "Security", desc: "Who can get in, and what happens if someone does." },
  { id: "reliability", label: "Reliability & recovery", desc: "Staying up, and coming back fast when something breaks." },
  { id: "cost", label: "Cost control", desc: "Knowing what you pay for, and not paying for idle resources." },
  { id: "operations", label: "Operations", desc: "How changes reach production and how problems are spotted." },
  { id: "performance", label: "Performance & scaling", desc: "Handling busy days without slowing down or over-paying." },
  { id: "data", label: "Data & compliance", desc: "Where your data lives and who is allowed to see it." },
];

export interface Option { t: string; s: number }
export interface Question { id: string; pillar: PillarId; q: string; options: Option[]; fix: string }

/** s = points (0 worst, 3 best). */
export const QUESTIONS: Question[] = [
  { id: "mfa", pillar: "security", q: "Do all admin accounts use multi-factor authentication (MFA)?", fix: "Turn on MFA for every admin and root/owner account, and remove shared logins.",
    options: [{ t: "Yes, enforced for everyone", s: 3 }, { t: "Most accounts", s: 2 }, { t: "Only some", s: 1 }, { t: "No / not sure", s: 0 }] },
  { id: "access", pillar: "security", q: "How are cloud permissions given out?", fix: "Move to least-privilege roles and review who has access every quarter.",
    options: [{ t: "Least-privilege roles, reviewed regularly", s: 3 }, { t: "Roles, but rarely reviewed", s: 2 }, { t: "Most people are admins", s: 0 }, { t: "Not sure", s: 0 }] },
  { id: "backup", pillar: "reliability", q: "When did you last test restoring from a backup?", fix: "Automate backups and test a full restore at least every quarter, with the steps written down.",
    options: [{ t: "In the last 3 months", s: 3 }, { t: "This year", s: 2 }, { t: "We have backups but never tested", s: 1 }, { t: "No backups / not sure", s: 0 }] },
  { id: "ha", pillar: "reliability", q: "What happens if one server or data centre zone fails?", fix: "Run critical systems across two or more zones with a standby database, and agree a recovery time target.",
    options: [{ t: "Automatic failover, no downtime", s: 3 }, { t: "We recover in under an hour", s: 2 }, { t: "We'd be down for hours or more", s: 1 }, { t: "Not sure", s: 0 }] },
  { id: "budget", pillar: "cost", q: "Do you get alerts before the cloud bill goes over budget?", fix: "Set monthly budgets with alerts at 50%, 80% and 100%, per project or team.",
    options: [{ t: "Yes, budgets and alerts per project", s: 3 }, { t: "One overall alert", s: 2 }, { t: "We only see the invoice", s: 0 }, { t: "Not sure", s: 0 }] },
  { id: "idle", pillar: "cost", q: "How often do you right-size or shut down unused resources?", fix: "Right-size servers monthly, switch off dev environments out of hours and use committed-use or reserved discounts for steady workloads.",
    options: [{ t: "Monthly, with discounts applied", s: 3 }, { t: "A few times a year", s: 2 }, { t: "Rarely", s: 1 }, { t: "Never", s: 0 }] },
  { id: "deploy", pillar: "operations", q: "How do changes reach production?", fix: "Use infrastructure as code (e.g. Terraform) and a CI/CD pipeline with review and one-click rollback.",
    options: [{ t: "CI/CD pipeline and infrastructure as code", s: 3 }, { t: "Scripts, partly automated", s: 2 }, { t: "Manually in the console or by SSH", s: 0 }, { t: "Not sure", s: 0 }] },
  { id: "monitor", pillar: "operations", q: "How do you find out something is broken?", fix: "Add uptime checks, error-rate and latency alerts that page an on-call engineer before customers notice.",
    options: [{ t: "Alerts reach an on-call engineer 24/7", s: 3 }, { t: "Alerts in office hours", s: 2 }, { t: "Customers tell us", s: 0 }, { t: "Not sure", s: 0 }] },
  { id: "scale", pillar: "performance", q: "What happens on your busiest days?", fix: "Turn on autoscaling and load-test before big campaigns, so capacity follows demand.",
    options: [{ t: "Autoscaling handles it", s: 3 }, { t: "We add capacity by hand in advance", s: 2 }, { t: "Things slow down or fail", s: 0 }, { t: "Not sure", s: 0 }] },
  { id: "cdn", pillar: "performance", q: "Are pages, images and files served through a CDN close to your users?", fix: "Put a CDN and caching in front of your site or app: faster pages and lower bandwidth bills.",
    options: [{ t: "Yes, with caching rules", s: 3 }, { t: "Partly", s: 2 }, { t: "No", s: 0 }, { t: "Not sure", s: 0 }] },
  { id: "residency", pillar: "data", q: "Do you know which countries your customer data, backups and logs are stored in?", fix: "Map where every copy of customer data lives and keep it in the regions your contracts and local laws require.",
    options: [{ t: "Yes, documented", s: 3 }, { t: "Main data yes, backups and logs not sure", s: 1 }, { t: "No", s: 0 }, { t: "Doesn't matter for us", s: 2 }] },
  { id: "encrypt", pillar: "data", q: "Is sensitive data encrypted, with access logged?", fix: "Encrypt data at rest and in transit, manage keys centrally and keep audit logs of who accessed what.",
    options: [{ t: "Yes, encrypted with audit logs", s: 3 }, { t: "Encrypted, no access logs", s: 2 }, { t: "Partly", s: 1 }, { t: "Not sure", s: 0 }] },
];

export type Answers = Record<string, number>;

export interface PillarScore { id: PillarId; label: string; score: number }
export interface Result { overall: number; grade: string; pillars: PillarScore[]; risks: { id: string; pillar: string; q: string; fix: string; points: number }[] }

export function scoreHealth(answers: Answers): Result {
  const pillars = PILLARS.map((p) => {
    const qs = QUESTIONS.filter((q) => q.pillar === p.id);
    const got = qs.reduce((s, q) => s + (answers[q.id] ?? 0), 0);
    return { id: p.id, label: p.label, score: Math.round((got / (qs.length * 3)) * 100) };
  });
  const overall = Math.round(pillars.reduce((s, p) => s + p.score, 0) / pillars.length);
  const grade = overall >= 85 ? "Excellent" : overall >= 70 ? "Good" : overall >= 50 ? "Needs attention" : "At risk";
  const risks = QUESTIONS.filter((q) => (answers[q.id] ?? 0) < 2)
    .map((q) => ({ id: q.id, pillar: PILLARS.find((p) => p.id === q.pillar)!.label, q: q.q, fix: q.fix, points: answers[q.id] ?? 0 }))
    .sort((a, b) => a.points - b.points);
  return { overall, grade, pillars, risks };
}

/** What we'd suggest next, based on the weakest area. */
export function nextStep(r: Result): { label: string; href: string; text: string } {
  const weakest = [...r.pillars].sort((a, b) => a.score - b.score)[0];
  if (r.overall < 50) return { label: "Cloud Readiness Assessment", href: "/contact?service=consulting&package=Cloud%20Readiness%20Assessment", text: "Several areas need work. A cloud expert reviews your setup and gives you a written, prioritised fix plan." };
  if (weakest.id === "security") return { label: "Security Health Check ($1,200, 5 days)", href: "/checkout?service=consulting&package=Security%20Health%20Check", text: "Your weakest area is security. Our fixed-price Security Health Check finds the risky settings and gives you a prioritised fix plan in 5 business days." };
  if (weakest.id === "cost") return { label: "Cost Optimization Sprint ($1,500, 2 weeks)", href: "/checkout?service=consulting&package=Cost%20Optimization%20Sprint", text: "Your biggest gap is cost control. In a 2-week sprint we right-size, apply discounts and set budget alerts, with a before/after savings report. Prefer to start free? Try the free cost review." };
  if (weakest.id === "reliability") return { label: "Disaster Recovery Setup ($3,500, 2–3 weeks)", href: "/checkout?service=consulting&package=Disaster%20Recovery%20Setup", text: "Your weakest area is reliability. We set up automated backups, a standby in a second region and a tested restore drill, at a fixed price." };
  return { label: "Managed cloud", href: "/managed-cloud", text: `Your weakest area is ${weakest.label.toLowerCase()}. Our managed cloud team fixes it and keeps it fixed with 24/7 monitoring.` };
}

export function healthSummary(answers: Answers, r: Result) {
  return [
    "Cloud health check: review request",
    `Overall score: ${r.overall}/100 (${r.grade})`,
    ...r.pillars.map((p) => `- ${p.label}: ${p.score}/100`),
    r.risks.length ? "Top risks:" : "No major risks flagged.",
    ...r.risks.slice(0, 6).map((x) => `- [${x.pillar}] ${x.q} Answer: ${QUESTIONS.find((q) => q.id === x.id)?.options.find((o) => o.s === answers[x.id])?.t || "not answered"}`),
  ].join("\n");
}
