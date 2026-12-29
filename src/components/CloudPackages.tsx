import { Link } from "wouter";
import { Box, Check, Clock, LifeBuoy, PiggyBank, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkoutHref } from "@/lib/checkout";
import { PACKAGE_SERVICES } from "@/lib/packages";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Box> = {
  "Security Health Check": ShieldCheck,
  "Cost Optimization Sprint": PiggyBank,
  "Disaster Recovery Setup": LifeBuoy,
  "Kubernetes Launch": Box,
};

export const cloudPackages = () => (PACKAGE_SERVICES.find((s) => s.id === "consulting")?.packages || []).filter((p) => p.group === "sprint");

/** Fixed-price cloud packages that can be bought online. */
export function CloudPackages({ heading = true, className }: { heading?: boolean; className?: string }) {
  const pkgs = cloudPackages();
  return (
    <section id="cloud-packages" className={cn("py-20 bg-white scroll-mt-20", className)}>
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {heading && (
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Fixed-price cloud packages</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">Clear scope, fixed price, start this week</h2>
            <p className="text-lg text-slate-600 mt-4">No discovery calls needed. Buy online for Google Cloud, AWS or Azure, and a certified expert starts within one business day.</p>
          </div>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pkgs.map((p) => {
            const Icon = ICONS[p.name] || Box;
            return (
              <div key={p.name} id={`pkg-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className={cn("relative flex flex-col p-7 rounded-3xl bg-white scroll-mt-28 target:ring-4 target:ring-primary/30", p.recommended ? "border-2 border-primary shadow-xl" : "border border-slate-200 shadow-sm")}>
                {p.recommended && <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider whitespace-nowrap">Most popular</div>}
                <span className="w-11 h-11 rounded-xl bg-blue-50 text-primary flex items-center justify-center"><Icon className="w-5 h-5" /></span>
                <h3 className="text-xl font-bold text-slate-900 mt-4">{p.name}</h3>
                {p.tagline && <p className="text-sm text-slate-500 mt-1">{p.tagline}</p>}
                <p className="text-4xl font-extrabold tracking-tight text-slate-900 mt-4">{p.price}</p>
                {p.delivery && <p className="inline-flex items-center gap-1.5 text-sm text-slate-600 mt-1"><Clock className="w-4 h-4" /> Delivered in {p.delivery}</p>}
                <ul className="space-y-2.5 mt-6 mb-8 flex-grow">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm"><Check className="w-4 h-4 text-primary shrink-0 mt-0.5" /><span className="text-slate-700">{f}</span></li>
                  ))}
                </ul>
                <Button asChild className="w-full h-12 rounded-xl text-base font-semibold"><Link href={checkoutHref("consulting", p.name)}>Buy now</Link></Button>
                <Link href={`/contact?service=consulting&package=${encodeURIComponent(p.name)}`} className="block text-center text-sm font-semibold text-slate-500 hover:text-primary py-2">or ask a question first</Link>
              </div>
            );
          })}
        </div>
        <p className="text-center text-sm text-slate-500 mt-8">Not sure which one you need? Take the free <Link href="/cloud-health-check" className="text-primary font-semibold hover:underline">cloud health check</Link>: it tells you where to start.</p>
      </div>
    </section>
  );
}
