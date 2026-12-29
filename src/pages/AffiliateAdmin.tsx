import { useEffect, useMemo, useState } from "react";
import {
  BarChart3, Check, ClipboardCheck, Download, ExternalLink, Eye, Loader2, LogOut, Mail, RotateCcw, Search, UserPlus, Users, Wallet, X,
} from "lucide-react";
import { Seo } from "@/components/Seo";
import { Layout } from "@/components/layout/Layout";
import { cn } from "@/lib/utils";
import { LEVELS, money, type PartnerStats, type ReferralStatus } from "@/lib/affiliates";

/* ---------------- Types (match /api/affiliate admin-overview) ---------------- */

interface AdminPartner {
  code: string;
  name: string;
  company: string | null;
  email: string | null;
  joined: string;
  audience: string | null;
  site: string | null;
  recruitedBy: string | null;
  stats: PartnerStats;
  signups: number;
  /** Visits through the partner's links (counts only, no IPs). Missing until click tracking is connected. */
  clicks?: { total: number; last30: number };
  taskUrl: string | null;
}
interface AdminReferral {
  id: string;
  date: string;
  client: string;
  clientEmail: string | null;
  service: string;
  pkg: string;
  value: number | null;
  recurring: boolean;
  commission: number | null;
  status: ReferralStatus;
  country?: string | null;
  partnerCode: string;
  partnerName: string;
  taskUrl: string | null;
  approved: boolean;
  paidOut: boolean;
}
interface AdminApplication {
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
interface Overview {
  email: string;
  totals: { partners: number; newPartners30: number; signups: number; referrals: number; paidClients: number; pending: number; approved: number; paidOut: number; pipeline: number; clicks?: number; clicks30?: number; applicationsPending?: number };
  partners: AdminPartner[];
  referrals: AdminReferral[];
  applications?: AdminApplication[];
}

/* ---------------- Demo data (/affiliates/admin?demo=1) ---------------- */

const st = (s: Partial<PartnerStats>): PartnerStats => ({ leads: 0, paidClients: 0, level: "partner", pending: 0, approved: 0, paidOut: 0, potential: 0, recruited: 0, ...s });
const DEMO: Overview = {
  email: "info@egowebservices.com",
  totals: { partners: 4, newPartners30: 2, signups: 14, referrals: 12, paidClients: 6, pending: 1114.2, approved: 720, paidOut: 1292, pipeline: 1874, clicks: 862, clicks30: 264, applicationsPending: 2 },
  applications: [
    { id: "a1", code: "karim-4d10", name: "Karim Haddad", company: "Gulf Growth Partners", email: "karim@example.com", date: "2026-12-28T09:00:00Z", status: "pending", audience: "Business owners and startups", site: "linkedin.com/in/karim", plan: "I advise SMEs in Riyadh and Dubai on digital transformation and would introduce clients who need cloud migration.", services: "Cloud Consulting & Migration, Web Development", recruitedBy: "sarah-7f3a", taskUrl: null },
    { id: "a2", code: "emma-77b1", name: "Emma Clarke", company: null, email: "emma@example.com", date: "2026-12-27T15:00:00Z", status: "pending", audience: "Online community, blog or YouTube", site: "youtube.com/@emmabuilds", plan: "Tech YouTube channel (18k subscribers) reviewing hosting providers.", services: "Managed Hosting", recruitedBy: null, taskUrl: null },
    { id: "a3", code: "deals-0f2c", name: "Coupon Deals", company: null, email: "deals@example.com", date: "2026-12-20T10:00:00Z", status: "declined", audience: "Other", site: "coupon-site.example", plan: "Coupon listings.", services: "All", recruitedBy: null, taskUrl: null },
  ],
  partners: [
    { code: "omar-91c2", name: "Omar Khaled", company: "Nile Digital", email: "omar@example.com", joined: "2026-12-18T10:00:00Z", audience: "Agency or freelancer clients", site: "nile-digital.example", recruitedBy: "sarah-7f3a", stats: st({ leads: 1, potential: 504 }), signups: 1, clicks: { total: 46, last30: 46 }, taskUrl: null },
    { code: "lina-2b80", name: "Lina Park", company: null, email: "lina@example.com", joined: "2026-12-02T10:00:00Z", audience: "Online community, blog or YouTube", site: "youtube.com/@lina", recruitedBy: "sarah-7f3a", stats: st({ leads: 2, potential: 1145 }), signups: 2, clicks: { total: 133, last30: 58 }, taskUrl: null },
    { code: "david-55ea", name: "David Mensah", company: "Mensah Advisory", email: "david@example.com", joined: "2026-10-11T10:00:00Z", audience: "Business owners and startups", site: "linkedin.com/in/david", recruitedBy: null, stats: st({ leads: 1, paidClients: 1, approved: 0 }), signups: 1, clicks: { total: 71, last30: 12 }, taskUrl: null },
    { code: "sarah-7f3a", name: "Sarah Ahmed", company: "Ahmed Consulting", email: "sarah@example.com", joined: "2026-08-01T10:00:00Z", audience: "IT and engineering teams", site: "linkedin.com/in/sarah", recruitedBy: null, stats: st({ leads: 8, paidClients: 5, level: "pro", pending: 1114.2, approved: 720, paidOut: 1292, potential: 225, recruited: 2 }), signups: 10, clicks: { total: 612, last30: 148 }, taskUrl: null },
  ],
  referrals: [
    { id: "r1", date: "2026-12-20T09:00:00Z", client: "Nadia Ltd", clientEmail: "hello@nadia.example", service: "Branding & Design", pkg: "Complete Brand", value: 2800, recurring: false, commission: 504, country: "United Kingdom", status: "Lead", partnerCode: "omar-91c2", partnerName: "Omar Khaled", taskUrl: null, approved: false, paidOut: false },
    { id: "r2", date: "2026-11-18T09:00:00Z", client: "Nile Logistics", clientEmail: "it@nilelog.example", service: "Cloud Consulting & Migration", pkg: "Cloud Migration", value: 7200, recurring: false, commission: 936, country: "United Arab Emirates", status: "Paid", partnerCode: "sarah-7f3a", partnerName: "Sarah Ahmed", taskUrl: null, approved: false, paidOut: false },
    { id: "r3", date: "2026-11-09T09:00:00Z", client: "Qasr Foods", clientEmail: "ops@qasr.example", service: "Managed Hosting", pkg: "Performance VPS", value: 45, recurring: true, commission: 178.2, country: "Qatar", status: "Paid", partnerCode: "sarah-7f3a", partnerName: "Sarah Ahmed", taskUrl: null, approved: false, paidOut: false },
    { id: "r4", date: "2026-10-21T09:00:00Z", client: "Tamer Academy", clientEmail: "info@tamer.example", service: "Digital Marketing", pkg: "Social Starter", value: 1200, recurring: true, commission: 720, country: "Saudi Arabia", status: "Approved", partnerCode: "sarah-7f3a", partnerName: "Sarah Ahmed", taskUrl: null, approved: true, paidOut: false },
    { id: "r5", date: "2026-09-25T09:00:00Z", client: "Mona Retail", clientEmail: "mona@retail.example", service: "Web Development", pkg: "E-commerce Platform", value: 9100, recurring: false, commission: 1092, country: "United States", status: "Paid out", partnerCode: "sarah-7f3a", partnerName: "Sarah Ahmed", taskUrl: null, approved: true, paidOut: true },
  ],
};

/* ---------------- Helpers ---------------- */

const STATUS_STYLE: Record<ReferralStatus, string> = {
  Lead: "bg-slate-100 text-slate-700",
  Quoted: "bg-amber-50 text-amber-800",
  Paid: "bg-blue-50 text-blue-800",
  Approved: "bg-green-50 text-green-800",
  "Paid out": "bg-green-600 text-white",
  Lost: "bg-red-50 text-red-700",
};
const levelName = (id: string) => LEVELS.find((l) => l.id === id)?.name || "Partner";
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

async function api(action: string, init?: RequestInit) {
  const r = await fetch(`/api/affiliate?action=${action}`, { credentials: "same-origin", ...init, headers: { "Content-Type": "application/json", ...(init?.headers || {}) } });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}

function downloadCsv(filename: string, rows: (string | number | null)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="text-3xl font-extrabold text-slate-900 mt-1">{value}</p>
      {sub && <p className="text-sm text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

/* ---------------- Sections ---------------- */

function OverviewTab({ o }: { o: Overview }) {
  const months = useMemo(() => {
    const now = new Date();
    const list = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { key: `${d.getFullYear()}-${d.getMonth()}`, m: d.toLocaleDateString("en-US", { month: "short" }), partners: 0, clients: 0 };
    });
    const slot = (iso: string) => {
      const d = new Date(iso);
      return list.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    };
    o.partners.forEach((p) => { const s = slot(p.joined); if (s) s.partners++; });
    o.referrals.forEach((r) => { const s = slot(r.date); if (s) s.clients++; });
    return list;
  }, [o]);
  const max = Math.max(1, ...months.map((m) => Math.max(m.partners, m.clients)));
  const top = [...o.partners].sort((a, b) => b.signups - a.signups).slice(0, 5);
  const t = o.totals;

  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Partners" value={String(t.partners)} sub={`${t.newPartners30} joined in the last 30 days${t.applicationsPending ? ` · ${t.applicationsPending} waiting for review` : ""}`} />
        <Stat label="Sign-ups through partner links" value={String(t.signups)} sub={`${t.referrals} clients · ${t.signups - t.referrals} partners${t.clicks30 !== undefined ? ` · ${t.clicks30} link clicks in 30 days` : ""}`} />
        <Stat label="Paying clients (12 months)" value={String(t.paidClients)} sub={`Pipeline: ${money(t.pipeline)} in commission`} />
        <Stat label="Commission to pay" value={money(t.approved)} sub={`Pending ${money(t.pending)} · paid ${money(t.paidOut)}`} />
      </div>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-primary" /> Sign-ups by month</h3>
            <div className="flex gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-primary" />New partners</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-400" />Referred clients</span>
            </div>
          </div>
          <div className="flex items-end gap-4 h-48">
            {months.map((m) => (
              <div key={m.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="flex items-end gap-1 w-full h-full justify-center">
                  {[["partners", "bg-primary"], ["clients", "bg-amber-400"]].map(([k, c]) => {
                    const v = m[k as "partners" | "clients"];
                    return (
                      <div key={k} className="flex flex-col items-center justify-end h-full w-1/2 max-w-6">
                        <span className="text-[11px] font-semibold text-slate-700">{v || ""}</span>
                        <div className={cn("w-full rounded-t", c)} style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />
                      </div>
                    );
                  })}
                </div>
                <span className="text-xs text-slate-500">{m.m}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6">
          <h3 className="font-bold text-slate-900 mb-4">Top partners by sign-ups</h3>
          {top.length === 0 ? <p className="text-slate-600">No partners yet.</p> : (
            <ul className="divide-y divide-slate-100">
              {top.map((p) => (
                <li key={p.code} className="py-3 flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-semibold text-slate-900 truncate">{p.name}</span>
                    <span className="block text-xs text-slate-500 font-mono">{p.code} · {levelName(p.stats.level)}</span>
                  </span>
                  <span className="text-right shrink-0">
                    <span className="block font-bold text-slate-900">{p.signups}</span>
                    <span className="block text-xs text-slate-500">{p.stats.paidClients} paying</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function PartnersTab({ o }: { o: Overview }) {
  const [q, setQ] = useState("");
  const rows = o.partners.filter((p) => !q || `${p.name} ${p.company} ${p.email} ${p.code}`.toLowerCase().includes(q.toLowerCase()));
  const exportCsv = () =>
    downloadCsv("ego-partners.csv", [
      ["Name", "Company", "Email", "Code", "Joined", "Level", "Link clicks", "Sign-ups", "Clients referred", "Partners recruited", "Paying clients", "Pending", "Ready to pay", "Paid out", "Recruited by", "Audience", "Website"],
      ...rows.map((p) => [p.name, p.company, p.email, p.code, p.joined.slice(0, 10), levelName(p.stats.level), p.clicks?.total ?? "", p.signups, p.stats.leads, p.stats.recruited || 0, p.stats.paidClients, p.stats.pending, p.stats.approved, p.stats.paidOut, p.recruitedBy, p.audience, p.site]),
    ]);
  return (
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div className="p-5 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <label className="relative flex-1 max-w-md">
          <span className="sr-only">Search partners</span>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or code" className="w-full h-11 rounded-xl border border-slate-200 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
        </label>
        <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 h-11 text-sm font-semibold hover:bg-slate-50"><Download className="w-4 h-4" /> Export CSV</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[980px]">
          <thead className="text-left text-slate-600 border-y border-slate-100 bg-slate-50">
            <tr>
              {["Partner", "Code", "Joined", "Level", "Clicks", "Sign-ups", "Paying", "Pending", "Ready to pay", "Paid out", ""].map((h) => <th key={h} className="px-5 py-3 font-semibold whitespace-nowrap">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.code} className="border-b border-slate-100 last:border-0 align-top">
                <td className="px-5 py-3">
                  <span className="block font-semibold text-slate-900">{p.name}{p.company ? <span className="font-normal text-slate-500"> · {p.company}</span> : null}</span>
                  {p.email && <a href={`mailto:${p.email}`} className="text-primary text-xs">{p.email}</a>}
                  {p.recruitedBy && <span className="block text-xs text-slate-500">Recruited by {p.recruitedBy}</span>}
                </td>
                <td className="px-5 py-3 font-mono text-slate-700">{p.code}</td>
                <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{day(p.joined)}</td>
                <td className="px-5 py-3">{levelName(p.stats.level)}</td>
                <td className="px-5 py-3">{p.clicks ? <><span className="font-semibold text-slate-900">{p.clicks.total}</span><span className="block text-xs text-slate-500">{p.clicks.last30} in 30 days</span></> : "—"}</td>
                <td className="px-5 py-3"><span className="font-bold text-slate-900">{p.signups}</span><span className="block text-xs text-slate-500">{p.stats.leads} clients · {p.stats.recruited || 0} partners</span></td>
                <td className="px-5 py-3">{p.stats.paidClients}</td>
                <td className="px-5 py-3">{money(p.stats.pending)}</td>
                <td className="px-5 py-3 font-semibold">{money(p.stats.approved)}</td>
                <td className="px-5 py-3">{money(p.stats.paidOut)}</td>
                <td className="px-5 py-3">{p.taskUrl && <a href={p.taskUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} in ClickUp`} className="text-slate-500 hover:text-primary"><ExternalLink className="w-4 h-4" /></a>}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={11} className="px-5 py-8 text-center text-slate-600">No partners match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReferralsTab({ o, demo, onChange }: { o: Overview; demo: boolean; onChange: (id: string, state: "approved" | "paid" | "reset") => Promise<void> }) {
  const [filter, setFilter] = useState<"all" | ReferralStatus>("all");
  const [busy, setBusy] = useState<string | null>(null);
  const rows = o.referrals.filter((r) => filter === "all" || r.status === filter);
  const act = async (id: string, state: "approved" | "paid" | "reset") => {
    setBusy(id + state);
    try { await onChange(id, state); } finally { setBusy(null); }
  };
  const exportCsv = () =>
    downloadCsv("ego-partner-referrals.csv", [
      ["Date", "Partner", "Partner code", "Client", "Client email", "Country", "Service", "Package", "Deal", "Commission", "Status"],
      ...rows.map((r) => [r.date.slice(0, 10), r.partnerName, r.partnerCode, r.client, r.clientEmail, r.country ?? null, r.service, r.pkg, r.value, r.commission, r.status]),
    ]);
  return (
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div className="p-5 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {(["all", "Lead", "Quoted", "Paid", "Approved", "Paid out", "Lost"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full px-3 py-1.5 text-sm font-medium border", filter === f ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-700 hover:bg-slate-50")}>{f === "all" ? "All" : f}</button>
          ))}
        </div>
        <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 h-10 text-sm font-semibold hover:bg-slate-50"><Download className="w-4 h-4" /> Export CSV</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[1040px]">
          <thead className="text-left text-slate-600 border-y border-slate-100 bg-slate-50">
            <tr>{["Date", "Partner", "Client", "Service", "Deal", "Commission", "Status", "Commission actions"].map((h) => <th key={h} className="px-5 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 last:border-0 align-top">
                <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{day(r.date)}</td>
                <td className="px-5 py-3"><span className="block font-medium text-slate-900">{r.partnerName}</span><span className="text-xs font-mono text-slate-500">{r.partnerCode}</span></td>
                <td className="px-5 py-3"><span className="block font-medium text-slate-900">{r.client}</span>{r.clientEmail && <span className="block text-xs text-slate-500">{r.clientEmail}</span>}{r.country && <span className="block text-xs text-slate-500">{r.country}</span>}</td>
                <td className="px-5 py-3 text-slate-700">{r.service}<span className="block text-slate-500">{r.pkg}</span></td>
                <td className="px-5 py-3 text-slate-700">{r.value === null ? "Being quoted" : `${money(r.value)}${r.recurring ? "/mo" : ""}`}</td>
                <td className={cn("px-5 py-3 font-semibold", r.status === "Lost" ? "text-slate-400 line-through" : "text-slate-900")}>{r.commission === null ? <span className="font-normal text-slate-500">Once priced</span> : money(r.commission)}</td>
                <td className="px-5 py-3"><span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_STYLE[r.status])}>{r.status}</span></td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap gap-2 items-center">
                    {!r.paidOut && !r.approved && r.status !== "Lost" && (
                      <button disabled={demo || !!busy} onClick={() => act(r.id, "approved")} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50">
                        {busy === r.id + "approved" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Approve
                      </button>
                    )}
                    {!r.paidOut && r.status !== "Lost" && (
                      <button disabled={demo || !!busy} onClick={() => act(r.id, "paid")} className="inline-flex items-center gap-1 rounded-lg bg-primary text-white px-2.5 py-1.5 text-xs font-semibold hover:bg-primary/90 disabled:opacity-50">
                        {busy === r.id + "paid" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wallet className="w-3.5 h-3.5" />} Mark paid
                      </button>
                    )}
                    {(r.approved || r.paidOut) && (
                      <button disabled={demo || !!busy} onClick={() => act(r.id, "reset")} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 disabled:opacity-50">
                        {busy === r.id + "reset" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />} Undo
                      </button>
                    )}
                    {r.taskUrl && <a href={r.taskUrl} target="_blank" rel="noopener noreferrer" aria-label="Open in ClickUp" className="text-slate-500 hover:text-primary"><ExternalLink className="w-4 h-4" /></a>}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="px-5 py-8 text-center text-slate-600">No referrals yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="px-5 py-4 text-xs text-slate-500 border-t border-slate-100">"Approve" counts commission as ready to pay before the 30-day refund window ends. "Mark paid" records that you've sent it; the partner sees it as Paid out. Both update the task's tags in ClickUp.</p>
    </div>
  );
}

function ApplicationsTab({ o, demo, onDecide }: { o: Overview; demo: boolean; onDecide: (id: string, decision: "approve" | "decline", reason: string) => Promise<string | null> }) {
  const [show, setShow] = useState<"pending" | "declined">("pending");
  const [busy, setBusy] = useState<string | null>(null);
  const [declining, setDeclining] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<{ id: string; text: string; ok: boolean } | null>(null);
  const apps = (o.applications || []).filter((a) => a.status === show);
  const counts = { pending: (o.applications || []).filter((a) => a.status === "pending").length, declined: (o.applications || []).filter((a) => a.status === "declined").length };

  const decide = async (id: string, decision: "approve" | "decline") => {
    setBusy(id + decision);
    const err = await onDecide(id, decision, decision === "decline" ? reason : "");
    setBusy(null);
    setMsg({ id, ok: !err, text: err || (decision === "approve" ? "Approved: the welcome pack and dashboard link are on their way." : "Declined: we've emailed them politely.") });
    if (!err) { setDeclining(null); setReason(""); }
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter applications">
        {(["pending", "declined"] as const).map((s) => (
          <button key={s} onClick={() => setShow(s)} className={cn("rounded-full px-4 py-1.5 text-sm font-medium border", show === s ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-700 hover:bg-slate-50")}>
            {s === "pending" ? "Waiting for review" : "Declined"} ({counts[s]})
          </button>
        ))}
      </div>
      {msg && <p className={cn("rounded-xl p-3 text-sm", msg.ok ? "bg-green-50 text-green-900 border border-green-200" : "bg-red-50 text-red-800 border border-red-200")} role="status">{msg.text}</p>}
      {apps.length === 0 && (
        <p className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-slate-600">{show === "pending" ? "No applications waiting. New ones appear here and in Slack." : "No declined applications."}</p>
      )}
      {apps.map((a) => (
        <div key={a.id} className="rounded-2xl bg-white border border-slate-200 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-lg font-bold text-slate-900">{a.name}{a.company ? <span className="font-normal text-slate-500"> · {a.company}</span> : null}</p>
              <p className="text-sm text-slate-500">{a.email && <a href={`mailto:${a.email}`} className="text-primary">{a.email}</a>} · applied {day(a.date)}{a.recruitedBy ? ` · referred by ${a.recruitedBy}` : ""}</p>
            </div>
            {a.taskUrl && <a href={a.taskUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary"><ExternalLink className="w-4 h-4" /> ClickUp</a>}
          </div>
          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 mt-4 text-sm">
            <div><dt className="text-slate-500">Audience</dt><dd className="text-slate-900">{a.audience || "Not given"}</dd></div>
            <div><dt className="text-slate-500">Website / profile</dt><dd className="text-slate-900 break-all">{a.site || "Not given"}</dd></div>
            <div><dt className="text-slate-500">Services to promote</dt><dd className="text-slate-900">{a.services || "Not given"}</dd></div>
            <div className="sm:col-span-2"><dt className="text-slate-500">How they'll promote</dt><dd className="text-slate-900 whitespace-pre-line">{a.plan || "Not given"}</dd></div>
          </dl>
          {a.status === "pending" && (
            declining === a.id ? (
              <div className="mt-5 grid gap-3">
                <label className="text-sm font-medium text-slate-900" htmlFor={`r-${a.id}`}>Reason to include in the email <span className="font-normal text-slate-500">(optional)</span></label>
                <textarea id={`r-${a.id}`} value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="For example: we're focusing on partners who work with businesses in the US and the Gulf for now." className="rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                <div className="flex gap-2">
                  <button disabled={demo || !!busy} onClick={() => decide(a.id, "decline")} className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 text-white px-4 h-10 text-sm font-semibold hover:bg-red-700 disabled:opacity-50">{busy === a.id + "decline" ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />} Send decline email</button>
                  <button onClick={() => { setDeclining(null); setReason(""); }} className="rounded-xl px-4 h-10 text-sm text-slate-600 hover:text-slate-900">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex flex-wrap gap-2">
                <button disabled={demo || !!busy} onClick={() => decide(a.id, "approve")} className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 text-white px-4 h-10 text-sm font-semibold hover:bg-green-700 disabled:opacity-50">{busy === a.id + "approve" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Approve & send welcome pack</button>
                <button disabled={!!busy} onClick={() => setDeclining(a.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 h-10 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><X className="w-4 h-4" /> Decline</button>
              </div>
            )
          )}
          {a.status === "declined" && (
            <div className="mt-5">
              <button disabled={demo || !!busy} onClick={() => decide(a.id, "approve")} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 h-10 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{busy === a.id + "approve" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Approve after all</button>
            </div>
          )}
        </div>
      ))}
      <p className="text-xs text-slate-500">Approving tags the application "affiliate-partner" in ClickUp and emails the welcome pack, dashboard sign-in and PDFs from affiliates@. Declining sends a polite email; they can apply again later.</p>
    </div>
  );
}

function SignupsTab({ o }: { o: Overview }) {
  const name = (code: string) => o.partners.find((p) => p.code === code)?.name || code;
  return (
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <h3 className="font-bold text-slate-900 p-6 pb-4">Newest partner sign-ups</h3>
      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {o.partners.map((p) => (
          <li key={p.code} className="px-6 py-4 grid md:grid-cols-[1.2fr_1fr_1fr] gap-2 text-sm">
            <span>
              <span className="block font-semibold text-slate-900">{p.name}{p.company ? <span className="font-normal text-slate-500"> · {p.company}</span> : null}</span>
              {p.email && <a href={`mailto:${p.email}`} className="text-primary">{p.email}</a>}
              <span className="block text-xs text-slate-500">{day(p.joined)} · code <span className="font-mono">{p.code}</span></span>
            </span>
            <span className="text-slate-700">{p.audience || "Audience not given"}{p.site && <span className="block text-slate-500 break-all">{p.site}</span>}</span>
            <span className="text-slate-700">{p.recruitedBy ? <>Signed up through <span className="font-semibold">{name(p.recruitedBy)}</span>'s link</> : "Signed up directly"}</span>
          </li>
        ))}
        {o.partners.length === 0 && <li className="px-6 py-8 text-center text-slate-600">No partners yet. Share egowebservices.com/affiliates to get your first sign-ups.</li>}
      </ul>
    </div>
  );
}

/* ---------------- Sign-in ---------------- */

function SignIn({ notice }: { notice?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const { status } = await api("admin-login", { method: "POST", body: JSON.stringify({ email }) }).catch(() => ({ status: 0 }));
    setState(status === 200 ? "sent" : "error");
  };
  return (
    <div className="max-w-md mx-auto rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-900/5 p-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Partner admin</h1>
      <p className="text-slate-600 mt-2">For the EGO team. Enter an admin email and we'll send a one-click sign-in link.</p>
      {notice && <p className="mt-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm p-3">{notice}</p>}
      {state === "sent" ? (
        <p className="mt-6 rounded-xl bg-green-50 border border-green-200 text-green-900 p-4">If {email} is an admin address, a sign-in link is on its way. It works for 20 minutes.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 grid gap-3">
          <label htmlFor="ad-email" className="text-sm font-medium text-slate-900">Admin email</label>
          <input id="ad-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl border border-slate-200 px-4 focus:outline-none focus:ring-2 focus:ring-primary/40" />
          <button disabled={state === "sending"} className="h-12 rounded-full bg-primary text-white font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-70">
            {state === "sending" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />} Email me a sign-in link
          </button>
          {state === "error" && <p className="text-sm text-red-600" role="alert">Something went wrong. Please try again.</p>}
        </form>
      )}
    </div>
  );
}

/* ---------------- Page ---------------- */

const TABS = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "applications", label: "Applications", icon: ClipboardCheck },
  { id: "partners", label: "Partners", icon: Users },
  { id: "referrals", label: "Referrals & commission", icon: Wallet },
  { id: "signups", label: "Sign-ups", icon: UserPlus },
] as const;

type View = { kind: "loading" } | { kind: "signedOut"; notice?: string } | { kind: "ready"; o: Overview; demo: boolean } | { kind: "error"; message: string };

export default function AffiliateAdmin() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("overview");

  const load = async (notice?: string) => {
    const { status, data } = await api("admin-overview").catch(() => ({ status: 0, data: {} as Record<string, unknown> }));
    if (status === 200) setView({ kind: "ready", o: data as unknown as Overview, demo: false });
    else if (status === 401) setView({ kind: "signedOut", notice });
    else setView({ kind: "error", message: (data as { error?: string }).error || "The admin dashboard is temporarily unavailable." });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1") {
      setView({ kind: "ready", o: DEMO, demo: true });
      return;
    }
    (async () => {
      const token = params.get("token");
      let notice: string | undefined;
      if (token) {
        window.history.replaceState(null, "", window.location.pathname);
        const s = await api("admin-session", { method: "POST", body: JSON.stringify({ token }) }).catch(() => ({ status: 0, data: {} }));
        if (s.status !== 200) notice = (s.data as { error?: string }).error || "That sign-in link has expired. Please request a new one.";
      }
      await load(notice);
    })();
  }, []);

  const changeCommission = async (taskId: string, state: "approved" | "paid" | "reset") => {
    const { status } = await api("admin-commission", { method: "POST", body: JSON.stringify({ taskId, state }) });
    if (status === 200) await load();
  };

  const decideApplication = async (taskId: string, decision: "approve" | "decline", reason: string) => {
    const { status, data } = await api("admin-application", { method: "POST", body: JSON.stringify({ taskId, decision, reason }) }).catch(() => ({ status: 0, data: {} as Record<string, unknown> }));
    if (status === 200) { await load(); return null; }
    return (data as { error?: string }).error || "Something went wrong. Please try again.";
  };

  const signOut = async () => {
    await api("admin-logout", { method: "POST" }).catch(() => null);
    setView({ kind: "signedOut" });
  };

  return (
    <Layout>
      <Seo path="/affiliates/admin" />
      {view.kind === "ready" && view.demo && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm">
          <div className="container mx-auto px-4 md:px-6 max-w-7xl py-2.5 flex items-center gap-2"><Eye className="w-4 h-4 shrink-0" /> Demo with sample data. Signed in, you see your real partners from ClickUp.</div>
        </div>
      )}
      <section className="bg-slate-50 min-h-[70vh] pb-20">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl pt-10">
          {view.kind === "loading" && <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" aria-label="Loading" /></div>}
          {view.kind === "signedOut" && <SignIn notice={view.notice} />}
          {view.kind === "error" && <p className="max-w-md mx-auto rounded-2xl bg-white border border-slate-200 p-6 text-slate-700">{view.message}</p>}
          {view.kind === "ready" && (
            <>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-primary">Partner program admin</p>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1">Partners & referrals</h1>
                  <p className="text-slate-600 mt-1">Live from ClickUp · signed in as {view.o.email}</p>
                </div>
                {!view.demo && <button onClick={signOut} className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"><LogOut className="w-4 h-4" /> Sign out</button>}
              </div>
              <div role="tablist" aria-label="Admin sections" className="flex gap-1 overflow-x-auto mb-8 border-b border-slate-200">
                {TABS.map((t) => (
                  <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                    className={cn("inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px", tab === t.id ? "border-primary text-primary" : "border-transparent text-slate-600 hover:text-slate-900")}>
                    <t.icon className="w-4 h-4" /> {t.label}
                    {t.id === "applications" && !!view.o.totals.applicationsPending && <span className="ml-1 rounded-full bg-red-500 text-white text-xs font-bold px-2 py-0.5">{view.o.totals.applicationsPending}</span>}
                  </button>
                ))}
              </div>
              {tab === "overview" && <OverviewTab o={view.o} />}
              {tab === "partners" && <PartnersTab o={view.o} />}
              {tab === "referrals" && <ReferralsTab o={view.o} demo={view.demo} onChange={changeCommission} />}
              {tab === "signups" && <SignupsTab o={view.o} />}
              {tab === "applications" && <ApplicationsTab o={view.o} demo={view.demo} onDecide={decideApplication} />}
            </>
          )}
        </div>
      </section>
    </Layout>
  );
}
