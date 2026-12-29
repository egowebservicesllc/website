/**
 * Partner (affiliate) program helpers. Nothing is stored outside ClickUp:
 *  - a partner is their application task, tagged "affiliate-partner",
 *    the client tag for their email and "pcode-<code>";
 *  - a referral is any lead/order task tagged "partner-<code>" (added
 *    automatically when the visitor arrived through the partner's link);
 *  - commission status comes from task tags: "paid" (set by the Stripe
 *    webhook or by hand), "commission-approved" and "commission-paid"
 *    (set by hand when you approve or pay a partner).
 */
import crypto from "node:crypto";
import { ENV } from "./env.js";
import { signToken, verifyToken } from "./portal.js";
import { addTag, emailFromTask, listAllTasks, listClientTasks, listTasksByTag, removeTag, taskTitle, taskUrl, type CuTask } from "./clickup.js";
import { PACKAGE_SERVICES, serviceByLabel } from "../../src/lib/packages.js";
import {
  REFUND_WINDOW_DAYS, commissionFor, levelFor, priceValue, ruleFor,
  type PartnerStats, type Referral, type ReferralStatus,
} from "../../src/lib/affiliates.js";

export const PARTNER_TAG = "affiliate-partner";
/** Every partner application gets this tag; PARTNER_TAG is added when it's approved. */
export const APPLICANT_TAG = "affiliate-applicant";
export const DECLINED_TAG = "affiliate-declined";
export const APPLICATION_PACKAGE = "Affiliate application";
export const partnerTag = (code: string) => `partner-${code}`;
export const codeTag = (code: string) => `pcode-${code}`;
/** On a partner's own application task: they signed up through another partner's link. */
export const recruitedTag = (code: string) => `recruited-${code}`;
const tagNames = (t: CuTask) => (t.tags || []).map((x) => x.name);
const codeOf = (t: CuTask) => tagNames(t).find((n) => n.startsWith("pcode-"))?.slice(6);

/** Short, readable and unique per email: "sarah-7f3a". */
export function makePartnerCode(name: string, email: string) {
  const first = (name.trim().split(/\s+/)[0] || "partner")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 12) || "partner";
  const hash = crypto.createHmac("sha256", ENV.portalSecret || "ego-partner").update(email.trim().toLowerCase()).digest("hex").slice(0, 4);
  return `${first}-${hash}`;
}

export const partnerLink = (code: string, path = "/") => `${ENV.siteUrl}${path}${path.includes("?") ? "&" : "?"}ref=${code}`;

/** The latest application for this email (pending, declined or approved), if any. */
export async function findApplication(email: string): Promise<{ task: CuTask; code: string | undefined; status: "pending" | "approved" | "declined" } | null> {
  const tasks = (await listClientTasks(email)).filter((t) => tagNames(t).some((n) => n === APPLICANT_TAG || n === PARTNER_TAG));
  if (!tasks.length) return null;
  const task = tasks.sort((a, b) => Number(b.date_created || 0) - Number(a.date_created || 0))[0];
  const tn = tagNames(task);
  return { task, code: codeOf(task), status: tn.includes(PARTNER_TAG) ? "approved" : tn.includes(DECLINED_TAG) ? "declined" : "pending" };
}

/** The partner's application task (first one, if they applied twice). */
export async function findPartner(email: string): Promise<{ task: CuTask; code: string; name: string } | null> {
  const tasks = (await listClientTasks(email)).filter((t) => (t.tags || []).some((x) => x.name === PARTNER_TAG));
  if (!tasks.length) return null;
  const task = tasks.sort((a, b) => Number(a.date_created || 0) - Number(b.date_created || 0))[0];
  const code = (task.tags || []).map((x) => x.name).find((n) => n.startsWith("pcode-"))?.slice(6);
  if (!code) return null;
  const name = (task.name.split(" — ")[1] || "").replace(/\s*\([^)]*\)\s*/g, " ").trim() || "Partner";
  return { task, code, name };
}

// ---------- Sign-in (separate cookie from the client portal) ----------

const COOKIE = "ego_partner";
const SESSION_DAYS = 30;

export const partnerLoginToken = (email: string, ttlSec: number) => signToken(email, "plogin", ttlSec);
export const verifyPartnerLogin = (token: string) => verifyToken(token, "plogin");

export function partnerSessionCookie(email: string) {
  const token = signToken(email, "psession", SESSION_DAYS * 86400);
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
}
export const clearPartnerCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

export function partnerSessionEmail(request: Request): string | null {
  const cookie = request.headers.get("cookie") || "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  return verifyToken(m?.[1], "psession");
}

// ---------- Referrals ----------

const DAY = 86400 * 1000;

/** "Cloud Migration — Sarah Ahmed (Acme Ltd) (EGO-…)" → "S**** A**** (A*** L**)": partners never see full client names. */
function maskedClient(taskName: string) {
  const who = (taskName.split(" — ")[1] || "Client").replace(/\s*\((?:EGO|SUP)-[^)]*\)\s*$/, "");
  return who.replace(/[\p{L}\p{N}]+/gu, (w) => w[0] + "*".repeat(Math.max(1, Math.min(w.length - 1, 6))));
}

function field(t: CuTask, label: string) {
  const text = `${t.markdown_description || ""}\n${t.text_content || ""}`;
  return text.match(new RegExp(`${label}:\\**\\s*([^\\n]+)`, "i"))?.[1].replace(/\*+/g, "").trim();
}

/** Service, package and price for a lead task, from its description and the price list. */
function dealOf(t: CuTask) {
  const pkgLine = field(t, "Package") || "";
  const pkgName = pkgLine.replace(/\s*\(.*\)\s*$/, "").trim() || taskTitle(t.name);
  const services = (field(t, "Services") || "").split(",").map((s) => s.trim()).filter(Boolean);
  let serviceId: string | undefined;
  let value: number | null = null;
  for (const svc of PACKAGE_SERVICES) {
    const p = svc.packages.find((x) => x.name.toLowerCase() === pkgName.toLowerCase());
    if (p) {
      serviceId = svc.id;
      value = priceValue(p.price);
      break;
    }
  }
  if (!serviceId && services[0]) serviceId = serviceByLabel(services[0])?.id;
  // A price written on the task ("Package: Custom ($12,000)" or "Deal value: $12,000") wins over the list price.
  const written = (pkgLine.match(/\(\s*\$([\d,.]+)/) || [])[1] || (field(t, "Deal value") || "").replace(/[^\d.]/g, "");
  if (written && Number(written.replace(/,/g, "")) > 0) value = Number(written.replace(/,/g, ""));
  const rule = ruleFor(serviceId);
  return { serviceId, rule, pkgName, serviceLabel: rule?.label || services[0] || "Other", value };
}

function statusOf(t: CuTask, paid: boolean): ReferralStatus {
  const tags = (t.tags || []).map((x) => x.name);
  const s = (t.status?.status || "").toLowerCase();
  if (tags.includes("commission-paid")) return "Paid out";
  if (/lost|cancel|reject|declin|spam/.test(s)) return "Lost";
  if (paid) {
    const age = Date.now() - Number(t.date_updated || t.date_created || Date.now());
    return tags.includes("commission-approved") || age > REFUND_WINDOW_DAYS * DAY ? "Approved" : "Paid";
  }
  if (/quot|proposal|negotiat|review/.test(s)) return "Quoted";
  return "Lead";
}

const isPaid = (t: CuTask) => {
  const tags = (t.tags || []).map((x) => x.name);
  return tags.includes("paid") || tags.includes("commission-approved") || tags.includes("commission-paid") || /complete|deliver|done|won/.test((t.status?.status || "").toLowerCase());
};

/** Turns a partner's referral tasks into referrals (oldest-first input) and totals. */
function buildReferrals(input: CuTask[], mask = true) {
  const tasks = input
    .filter((t) => !tagNames(t).includes(PARTNER_TAG))
    .sort((a, b) => Number(a.date_created || 0) - Number(b.date_created || 0));

  let paidSoFar = 0;
  const yearAgo = Date.now() - 365 * DAY;
  const referrals: (Referral & { task: CuTask })[] = tasks.map((t) => {
    const deal = dealOf(t);
    const paid = isPaid(t);
    const status = statusOf(t, paid);
    // Each paying client earns at the level reached by the paying clients before it.
    const level = levelFor(paidSoFar);
    if (paid && status !== "Lost") paidSoFar++;
    const commission = deal.rule && deal.value ? commissionFor(deal.rule, deal.value, level) : null;
    return {
      id: t.id,
      date: new Date(Number(t.date_created || Date.now())).toISOString(),
      client: mask ? maskedClient(t.name) : clientName(t.name),
      service: deal.serviceLabel,
      pkg: deal.pkgName,
      value: deal.value,
      recurring: deal.rule?.type === "recurring",
      commission,
      status,
      country: field(t, "Country") || null,
      task: t,
    };
  });

  const sum = (s: ReferralStatus) => referrals.filter((r) => r.status === s).reduce((a, r) => a + (r.commission || 0), 0);
  const paidClients = referrals.filter((r) => ["Paid", "Approved", "Paid out"].includes(r.status) && Date.parse(r.date) > yearAgo).length;
  const stats: PartnerStats = {
    leads: referrals.length,
    paidClients,
    level: levelFor(paidClients).id,
    pending: sum("Paid"),
    approved: sum("Approved"),
    paidOut: sum("Paid out"),
    potential: sum("Lead") + sum("Quoted"),
    recruited: 0,
  };
  return { referrals: referrals.reverse(), stats };
}

export async function partnerReferrals(code: string): Promise<{ referrals: Referral[]; stats: PartnerStats }> {
  const [tasks, recruits] = await Promise.all([listTasksByTag(partnerTag(code)), listTasksByTag(recruitedTag(code))]);
  const { referrals, stats } = buildReferrals(tasks);
  stats.recruited = recruits.filter((t) => tagNames(t).includes(PARTNER_TAG)).length;
  return { referrals: referrals.map(({ task: _t, ...r }) => r), stats };
}

/* ---------------- Admin (owner) dashboard ---------------- */

const ADMIN_COOKIE = "ego_affadmin";
const ADMIN_DAYS = 7;

export const adminEmails = () => ENV.affiliateAdminEmails.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
export const isAdminEmail = (email: string) => adminEmails().includes(email.trim().toLowerCase());
export const adminLoginToken = (email: string) => signToken(email, "alogin", 20 * 60);
export const verifyAdminLogin = (token: string) => {
  const e = verifyToken(token, "alogin");
  return e && isAdminEmail(e) ? e : null;
};
export function adminSessionCookie(email: string) {
  return `${ADMIN_COOKIE}=${signToken(email, "asession", ADMIN_DAYS * 86400)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${ADMIN_DAYS * 86400}`;
}
export const clearAdminCookie = () => `${ADMIN_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export function adminSessionEmail(request: Request): string | null {
  const m = (request.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE}=([^;]+)`));
  const e = verifyToken(m?.[1], "asession");
  return e && isAdminEmail(e) ? e : null;
}

/** "Partner application — Sarah Ahmed (Acme) (EGO-…)" → "Sarah Ahmed (Acme)". */
function clientName(taskName: string) {
  return (taskName.split(" — ")[1] || "Client").replace(/\s*\((?:EGO|SUP)-[^)]*\)\s*$/, "").trim();
}

export interface AdminPartner {
  code: string;
  name: string;
  company: string | null;
  email: string | null;
  joined: string;
  audience: string | null;
  site: string | null;
  recruitedBy: string | null;
  stats: PartnerStats;
  /** Every sign-up through the partner's link: referred clients plus partners they recruited. */
  signups: number;
  taskUrl: string | null;
}

export interface AdminApplication {
  id: string;
  code: string | null;
  name: string;
  company: string | null;
  email: string | null;
  date: string;
  status: "pending" | "declined";
  audience: string | null;
  site: string | null;
  plan: string | null;
  services: string | null;
  recruitedBy: string | null;
  taskUrl: string | null;
}

export interface AdminReferral extends Referral {
  partnerCode: string;
  partnerName: string;
  clientEmail: string | null;
  taskUrl: string | null;
  approved: boolean;
  paidOut: boolean;
}

/** One read of the ClickUp list, grouped into partners, their sign-ups and commission. */
export async function adminOverview() {
  const tasks = await listAllTasks();
  const partnerTasks = tasks
    .filter((t) => tagNames(t).includes(PARTNER_TAG) && codeOf(t))
    .sort((a, b) => Number(a.date_created || 0) - Number(b.date_created || 0));
  const seen = new Set<string>();
  const partners: AdminPartner[] = [];
  const referrals: AdminReferral[] = [];

  for (const pt of partnerTasks) {
    const code = codeOf(pt)!;
    if (seen.has(code)) continue; // applied twice: first application wins
    seen.add(code);
    const name = clientName(pt.name);
    const own = tasks.filter((t) => tagNames(t).includes(partnerTag(code)));
    const { referrals: refs, stats } = buildReferrals(own, false);
    stats.recruited = partnerTasks.filter((t) => tagNames(t).includes(recruitedTag(code))).length;
    const company = name.match(/\(([^)]+)\)\s*$/)?.[1] || null;
    partners.push({
      code,
      name: name.replace(/\s*\([^)]*\)\s*$/, "").trim() || "Partner",
      company,
      email: emailFromTask(pt),
      joined: new Date(Number(pt.date_created || Date.now())).toISOString(),
      audience: field(pt, "Audience") || null,
      site: field(pt, "Website / profile") || null,
      recruitedBy: tagNames(pt).find((n) => n.startsWith("recruited-"))?.slice(10) || null,
      stats,
      signups: stats.leads + (stats.recruited || 0),
      taskUrl: taskUrl(pt.id) || null,
    });
    for (const r of refs) {
      const tn = tagNames(r.task);
      referrals.push({
        id: r.id, date: r.date, client: r.client, service: r.service, pkg: r.pkg, value: r.value, recurring: r.recurring,
        commission: r.commission, status: r.status, country: r.country,
        partnerCode: code,
        partnerName: partners[partners.length - 1].name,
        clientEmail: emailFromTask(r.task),
        taskUrl: taskUrl(r.task.id) || null,
        approved: tn.includes("commission-approved"),
        paidOut: tn.includes("commission-paid"),
      });
    }
  }

  referrals.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  // Applications waiting for a decision (and recently declined ones).
  const applications: AdminApplication[] = tasks
    .filter((t) => tagNames(t).includes(APPLICANT_TAG) && !tagNames(t).includes(PARTNER_TAG))
    .sort((a, b) => Number(b.date_created || 0) - Number(a.date_created || 0))
    .map((t) => {
      const name = clientName(t.name);
      return {
        id: t.id,
        code: codeOf(t) || null,
        name: name.replace(/\s*\([^)]*\)\s*$/, "").trim() || "Applicant",
        company: name.match(/\(([^)]+)\)\s*$/)?.[1] || null,
        email: emailFromTask(t),
        date: new Date(Number(t.date_created || Date.now())).toISOString(),
        status: tagNames(t).includes(DECLINED_TAG) ? "declined" : "pending",
        audience: field(t, "Audience") || null,
        site: field(t, "Website / profile") || null,
        plan: field(t, "How they'll promote") || null,
        services: field(t, "Services to promote") || null,
        recruitedBy: tagNames(t).find((n) => n.startsWith("recruited-"))?.slice(10) || null,
        taskUrl: taskUrl(t.id) || null,
      };
    });
  const add = (k: keyof PartnerStats) => partners.reduce((a, p) => a + (Number(p.stats[k]) || 0), 0);
  const monthAgo = Date.now() - 30 * DAY;
  const totals = {
    partners: partners.length,
    newPartners30: partners.filter((p) => Date.parse(p.joined) > monthAgo).length,
    signups: partners.reduce((a, p) => a + p.signups, 0),
    referrals: referrals.length,
    paidClients: add("paidClients"),
    pending: add("pending"),
    approved: add("approved"),
    paidOut: add("paidOut"),
    pipeline: add("potential"),
    applicationsPending: applications.filter((a) => a.status === "pending").length,
  };
  return { totals, partners: partners.reverse(), referrals, applications };
}

/** Admin action on a referral task: approve commission early, mark it paid out, or undo both. */
export async function setCommissionState(taskId: string, state: "approved" | "paid" | "reset") {
  const tasks = await listAllTasks();
  const t = tasks.find((x) => x.id === taskId);
  if (!t || !tagNames(t).some((n) => n.startsWith("partner-"))) return false;
  if (state === "approved") await addTag(taskId, "commission-approved");
  if (state === "paid") {
    await addTag(taskId, "commission-approved");
    await addTag(taskId, "commission-paid");
  }
  if (state === "reset") {
    await removeTag(taskId, "commission-paid");
    await removeTag(taskId, "commission-approved");
  }
  return true;
}
