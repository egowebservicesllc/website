import { Link } from "wouter";
import { Activity, ArrowRight, LayoutDashboard, Network, PiggyBank } from "lucide-react";

const TOOLS = [
  { href: "/design-my-cloud", icon: Network, title: "Design my cloud", desc: "Five questions, then a reference architecture, region and rough monthly budget on Google Cloud, AWS or Azure.", cta: "Design it in 60 seconds" },
  { href: "/cloud-bill-check", icon: PiggyBank, title: "Cloud bill check", desc: "Drop in your billing CSV and see where the money goes. Read in your browser, never uploaded.", cta: "Check my bill" },
  { href: "/cloud-health-check", icon: Activity, title: "Cloud health check", desc: "Score your security, reliability and cost in 3 minutes and get a prioritised fix list.", cta: "Get my score" },
  { href: "/portal?demo=1", icon: LayoutDashboard, title: "Try the client portal", desc: "See the dashboard every client gets: live project status, messages, files and billing.", cta: "Open the demo" },
];

/** Free, hands-on tools: let visitors use our expertise before they talk to us. */
export function FreeTools() {
  return (
    <section className="py-20 bg-slate-50 border-b border-slate-100">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Free tools</p>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">Try our expertise before you talk to us</h2>
          <p className="text-lg text-slate-600 mt-4">No sign-up needed. Get a useful answer in a minute, then decide if you want our help.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TOOLS.map((t) => (
            <Link key={t.href} href={t.href} className="group rounded-3xl border border-slate-200 bg-white p-7 hover:border-primary hover:shadow-xl transition flex flex-col">
              <span className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center"><t.icon className="w-6 h-6" /></span>
              <span className="block text-xl font-bold text-slate-900 mt-5">{t.title}</span>
              <span className="block text-slate-600 mt-2 flex-1">{t.desc}</span>
              <span className="inline-flex items-center gap-1.5 mt-5 font-semibold text-primary">{t.cta} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
