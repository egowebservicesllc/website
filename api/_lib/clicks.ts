/**
 * Partner link clicks, kept in Upstash Redis (REST API, no extra package).
 * We store counts only: per day, country (from Vercel's geo header), traffic
 * source and landing page. No IP addresses, cookies or personal data.
 *
 * Keys per partner code:
 *   pc:<code>:n  total clicks           pc:<code>:d  hash day → clicks
 *   pc:<code>:c  hash country → clicks  pc:<code>:s  hash source → clicks
 *   pc:<code>:p  hash landing page → clicks
 */
import { ENV, has } from "./env.js";

export interface ClickStats {
  total: number;
  last30: number;
  /** Last 30 days, oldest first. */
  days: { d: string; n: number }[];
  countries: [string, number][];
  sources: [string, number][];
  pages: [string, number][];
}

type Cmd = (string | number)[];

async function pipeline(cmds: Cmd[]): Promise<unknown[]> {
  const res = await fetch(`${ENV.redisUrl.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ENV.redisToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => r.result);
}

const day = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
const clean = (s: string, max: number) => s.replace(/[^\w.\-/ ]/g, "").slice(0, max) || "other";

export const validCode = (code: string) => /^[a-z0-9][a-z0-9-]{1,31}$/.test(code);

/** Counts one click. `source` is a host name or utm_source; `page` the landing path. */
export async function recordClick(code: string, { country, source, page }: { country?: string | null; source?: string; page?: string }) {
  if (!has.redis() || !validCode(code)) return false;
  const cc = /^[A-Z]{2}$/.test(country || "") ? (country as string) : "XX";
  const src = clean((source || "direct").toLowerCase().replace(/^www\./, ""), 60);
  const pg = clean((page || "/").split("?")[0], 80);
  const k = `pc:${code}`;
  await pipeline([
    ["INCR", `${k}:n`],
    ["HINCRBY", `${k}:d`, day(), 1],
    ["HINCRBY", `${k}:c`, cc, 1],
    ["HINCRBY", `${k}:s`, src, 1],
    ["HINCRBY", `${k}:p`, pg, 1],
  ]);
  return true;
}

const pairs = (flat: unknown): [string, number][] => {
  const a = Array.isArray(flat) ? (flat as string[]) : [];
  const out: [string, number][] = [];
  for (let i = 0; i + 1 < a.length; i += 2) out.push([a[i], Number(a[i + 1]) || 0]);
  return out.sort((x, y) => y[1] - x[1]);
};

function last30(dayPairs: [string, number][]) {
  const map = new Map(dayPairs);
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = day(Date.now() - (29 - i) * 86400_000);
    return { d, n: map.get(d) || 0 };
  });
  return { days, last30: days.reduce((s, x) => s + x.n, 0) };
}

/** Full click stats for one partner (partner dashboard). */
export async function partnerClicks(code: string): Promise<ClickStats | null> {
  if (!has.redis() || !validCode(code)) return null;
  const k = `pc:${code}`;
  const [n, d, c, s, p] = await pipeline([["GET", `${k}:n`], ["HGETALL", `${k}:d`], ["HGETALL", `${k}:c`], ["HGETALL", `${k}:s`], ["HGETALL", `${k}:p`]]);
  const { days, last30: l30 } = last30(pairs(d));
  return { total: Number(n) || 0, last30: l30, days, countries: pairs(c).slice(0, 8), sources: pairs(s).slice(0, 8), pages: pairs(p).slice(0, 8) };
}

/** Totals for many partners at once (admin dashboard). */
export async function clicksForCodes(codes: string[]): Promise<Record<string, { total: number; last30: number }>> {
  const out: Record<string, { total: number; last30: number }> = {};
  if (!has.redis() || !codes.length) return out;
  const list = codes.filter(validCode).slice(0, 500);
  const res = await pipeline(list.flatMap((c) => [["GET", `pc:${c}:n`], ["HGETALL", `pc:${c}:d`]] as Cmd[]));
  list.forEach((c, i) => {
    out[c] = { total: Number(res[i * 2]) || 0, last30: last30(pairs(res[i * 2 + 1])).last30 };
  });
  return out;
}
