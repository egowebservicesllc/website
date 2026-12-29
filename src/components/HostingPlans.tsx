import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Check, Globe2, HardDrive, Server, ServerCog, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkoutHref, priceLabel, type Billing } from "@/lib/checkout";
import { HOSTING_GROUPS, HOSTING_INCLUDED, HOSTING_LOCATIONS, PACKAGE_SERVICES, type Package } from "@/lib/packages";
import { cn } from "@/lib/utils";

type GroupId = (typeof HOSTING_GROUPS)[number]["id"];
const ICONS: Record<GroupId, typeof Server> = { shared: HardDrive, vps: Server, dedicated: ServerCog };

export const pkgAnchor = (name: string) => `pkg-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const hostingPackages = () => PACKAGE_SERVICES.find((s) => s.id === "hosting")?.packages || [];

/** Which tab a URL hash points at: #vps-hosting, #pkg-vps-growth, … */
function groupFromHash(hash: string): GroupId | null {
  const h = hash.replace(/^#/, "");
  const g = HOSTING_GROUPS.find((x) => x.anchor === h);
  if (g) return g.id;
  const p = hostingPackages().find((x) => pkgAnchor(x.name) === h);
  return p?.group && p.group !== "cloud" && p.group !== "sprint" ? (p.group as GroupId) : null;
}

/**
 * Shared, VPS and Dedicated plans: three priced plans plus Custom for each,
 * a monthly/yearly switch and the full spec sheet. Used on /hosting and /pricing.
 */
export function HostingPlans({ onQuote, heading = true }: { onQuote?: (pkgName: string) => void; heading?: boolean }) {
  const [group, setGroup] = useState<GroupId>("shared");
  const [billing, setBilling] = useState<Billing>("month");

  useEffect(() => {
    const apply = () => {
      const g = groupFromHash(window.location.hash);
      if (g) setGroup(g);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const meta = HOSTING_GROUPS.find((g) => g.id === group)!;
  const plans = hostingPackages().filter((p) => p.group === group);
  const priced = plans.filter((p) => p.specs);
  const rows = priced[0]?.specs?.map(([label]) => label) || [];

  const quote = (p: Package) =>
    onQuote ? (
      <Button variant="outline" className="w-full h-12 rounded-xl text-base font-semibold" onClick={() => onQuote(p.name)}>Get a custom quote</Button>
    ) : (
      <Button asChild variant="outline" className="w-full h-12 rounded-xl text-base font-semibold">
        <Link href={`/contact?service=hosting&package=${encodeURIComponent(p.name)}`}>Get a custom quote</Link>
      </Button>
    );

  return (
    <div>
      {heading && (
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Hosting plans</h2>
          <p className="text-lg text-slate-600">Three ready-made plans in every range, or a custom build. Pay monthly, or yearly and get 2 months free.</p>
        </div>
      )}

      {/* Range tabs + billing switch */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mb-4">
        <div role="tablist" aria-label="Hosting type" className="grid grid-cols-3 w-full lg:w-auto gap-1 rounded-2xl bg-white border border-slate-200 p-1">
          {HOSTING_GROUPS.map((g) => {
            const Icon = ICONS[g.id];
            return (
              <button key={g.id} id={g.anchor} role="tab" aria-selected={group === g.id} onClick={() => setGroup(g.id)}
                className={cn("scroll-mt-32 inline-flex items-center justify-center gap-2 rounded-xl px-3 sm:px-5 py-3 text-sm font-semibold transition", group === g.id ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-slate-100")}>
                <Icon className="w-4 h-4 hidden sm:block" /> {g.label.replace(" Hosting", "").replace(" Servers", "")}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1" role="group" aria-label="Billing period">
          {(["month", "year"] as const).map((b) => (
            <button key={b} type="button" onClick={() => setBilling(b)} aria-pressed={billing === b}
              className={cn("rounded-xl px-4 py-2.5 text-sm font-semibold", billing === b ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900")}>
              {b === "month" ? "Monthly" : <>Yearly <span className="text-green-700">· 2 months free</span></>}
            </button>
          ))}
        </div>
      </div>
      <p className="text-center lg:text-left text-slate-600 mb-10">{meta.tagline}</p>

      {/* Plan cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((p) => (
          <div key={p.name} id={pkgAnchor(p.name)}
            className={cn("relative flex flex-col p-7 rounded-3xl bg-white scroll-mt-32 target:ring-4 target:ring-primary/30", p.recommended ? "border-2 border-primary shadow-xl" : "border border-slate-200 shadow-sm")}>
            {p.recommended && <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider whitespace-nowrap">Most popular</div>}
            <h3 className="text-xl font-bold text-slate-900">{p.name}</h3>
            {p.checkout ? (
              <div className="mt-2 mb-6">
                <div className="flex items-baseline gap-1 text-slate-900">
                  <span className="text-4xl font-extrabold tracking-tight">{priceLabel(p, billing).split("/")[0]}</span>
                  <span className="text-slate-500 font-medium">/{billing === "year" ? "year" : "mo"}</span>
                </div>
                <p className="text-sm text-slate-500 mt-1 h-5">{billing === "year" ? `Works out at $${((p.checkout.amountCents * 10) / 1200).toFixed(2)}/mo` : "\u00a0"}</p>
              </div>
            ) : (
              <div className="mt-2 mb-6">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900">Custom</span>
                <p className="text-sm text-slate-500 mt-1 h-5">Built around your needs</p>
              </div>
            )}
            <ul className="space-y-3 mb-8 flex-grow">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-3"><Check className="w-5 h-5 text-primary shrink-0 mt-0.5" /><span className="text-slate-700 font-medium">{f}</span></li>
              ))}
            </ul>
            {p.checkout ? (
              <div className="space-y-2">
                <Button asChild className="w-full h-12 rounded-xl text-base font-semibold"><Link href={checkoutHref("hosting", p.name, billing)}>Buy now</Link></Button>
                {onQuote ? (
                  <button type="button" onClick={() => onQuote(p.name)} className="block w-full text-center text-sm font-semibold text-slate-500 hover:text-primary py-1">or ask a question first</button>
                ) : (
                  <Link href={`/contact?service=hosting&package=${encodeURIComponent(p.name)}`} className="block text-center text-sm font-semibold text-slate-500 hover:text-primary py-1">or ask a question first</Link>
                )}
              </div>
            ) : quote(p)}
          </div>
        ))}
      </div>

      {/* Full specs */}
      {rows.length > 0 && (
        <div className="mt-12 rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">Compare {meta.label} plans</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="px-6 py-3 font-semibold text-slate-600 w-1/4">Spec</th>
                  {priced.map((p) => <th key={p.name} className={cn("px-6 py-3 font-semibold", p.recommended ? "text-primary" : "text-slate-900")}>{p.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((label, i) => (
                  <tr key={label} className="border-t border-slate-100">
                    <td className="px-6 py-3 text-slate-600">{label}</td>
                    {priced.map((p) => <td key={p.name} className="px-6 py-3 font-medium text-slate-900">{p.specs?.[i]?.[1]}</td>)}
                  </tr>
                ))}
                <tr className="border-t border-slate-100 bg-slate-50/60">
                  <td className="px-6 py-3 text-slate-600">Price</td>
                  {priced.map((p) => <td key={p.name} className="px-6 py-3 font-bold text-slate-900">{priceLabel(p, billing)}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Included + locations */}
      <div className="mt-6 grid md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4"><ShieldCheck className="w-5 h-5 text-primary" /> Included with every plan</h3>
          <ul className="grid sm:grid-cols-2 gap-2 text-sm">
            {HOSTING_INCLUDED.map((f) => <li key={f} className="flex gap-2 text-slate-700"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />{f}</li>)}
          </ul>
        </div>
        <div className="rounded-3xl bg-white border border-slate-200 p-6">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4"><Globe2 className="w-5 h-5 text-primary" /> Choose your data center</h3>
          <div className="flex flex-wrap gap-2">
            {HOSTING_LOCATIONS.map((l) => <span key={l} className="rounded-full bg-blue-50 text-primary text-sm font-semibold px-4 py-1.5">{l}</span>)}
          </div>
          <p className="text-sm text-slate-600 mt-4">Pick the location closest to your customers at checkout. Need Google Cloud, AWS or Azure instead? See <Link href="/managed-cloud" className="text-primary font-semibold hover:underline">managed cloud</Link>.</p>
        </div>
      </div>
    </div>
  );
}
