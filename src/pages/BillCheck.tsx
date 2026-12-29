import { useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, FileUp, Lock, PiggyBank, RotateCcw } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Layout } from "@/components/layout/Layout";
import { ToolLeadForm } from "@/components/ToolLeadForm";
import { SAMPLE_CSV, analyseBill, tipsFor, type BillResult } from "@/lib/billcheck";

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const HOW = [
  { cloud: "Google Cloud", steps: "Billing → Reports → group by Service → Download CSV." },
  { cloud: "AWS", steps: "Billing and Cost Management → Cost Explorer → group by Service → Download CSV." },
  { cloud: "Azure", steps: "Cost Management → Cost analysis → view by Service name → Download → CSV." },
];

export default function BillCheck() {
  const [result, setResult] = useState<BillResult | null>(null);
  const [sample, setSample] = useState(false);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const read = (text: string, isSample = false) => {
    const r = analyseBill(text);
    if (!r) {
      setError("We couldn't find a service and cost column in that file. Export the report grouped by service as CSV, or try the sample bill.");
      return;
    }
    setError("");
    setSample(isSample);
    setResult(r);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onFile = (f?: File | null) => {
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) return setError("That file is over 20 MB. Export a monthly summary grouped by service instead.");
    f.text().then((t) => read(t)).catch(() => setError("We couldn't read that file. Please export it as CSV."));
  };

  const groups = result ? tipsFor(result.lines) : [];
  const top = result?.lines.slice(0, 8) || [];
  const max = top[0]?.cost || 1;
  const summary = () =>
    result
      ? [
          "Cloud bill check: review request",
          `Cloud: ${result.cloud} · Total in file: ${usd(result.total)}${sample ? " (SAMPLE BILL, not the visitor's own)" : ""}`,
          ...result.lines.slice(0, 12).map((l) => `- ${l.service}: ${usd(l.cost)}`),
        ].join("\n")
      : "";

  return (
    <Layout>
      <Seo path="/cloud-bill-check" />
      <section className="bg-slate-50 border-b border-slate-200 pt-16 pb-12 md:pt-24 md:pb-16">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Free tool · Google Cloud, AWS & Azure</p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-3">Cloud bill check</h1>
          <p className="text-lg text-slate-600 mt-4 max-w-2xl mx-auto">Drop in your billing export and see in seconds where your money goes, and where engineers usually find savings.</p>
          <p className="inline-flex items-center gap-2 mt-5 rounded-full bg-white border border-slate-200 px-4 py-2 text-sm text-slate-700"><Lock className="w-4 h-4 text-green-600" /> Your file is read in your browser and never uploaded.</p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          {!result ? (
            <div className="grid lg:grid-cols-[1.2fr_1fr] gap-8 items-start">
              <div>
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files?.[0]); }}
                  className={`w-full rounded-3xl border-2 border-dashed p-10 md:p-14 text-center transition ${drag ? "border-primary bg-blue-50" : "border-slate-300 bg-white hover:border-primary"}`}
                >
                  <FileUp className="w-10 h-10 text-primary mx-auto" />
                  <span className="block text-lg font-bold text-slate-900 mt-4">Drop your billing CSV here</span>
                  <span className="block text-slate-500 mt-1">or click to choose a file</span>
                </button>
                <input ref={input} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
                <button onClick={() => read(SAMPLE_CSV, true)} className="mt-4 text-sm font-semibold text-primary underline underline-offset-4">No file to hand? Try a sample bill</button>
              </div>
              <div className="rounded-3xl bg-white border border-slate-200 p-6">
                <h2 className="font-bold text-slate-900 mb-4">How to export your bill (2 minutes)</h2>
                <ul className="grid gap-4">
                  {HOW.map((h) => (
                    <li key={h.cloud} className="text-sm"><span className="block font-semibold text-slate-900">{h.cloud}</span><span className="text-slate-600">{h.steps}</span></li>
                  ))}
                </ul>
                <p className="text-xs text-slate-500 mt-5">A month grouped by service works best. You never need to share passwords or account access.</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-primary">{sample ? "Sample bill" : "Your bill"}{result.cloud !== "Unknown" ? ` · ${result.cloud}` : ""}</p>
                  <h2 className="text-3xl font-extrabold text-slate-900 mt-1">{usd(result.total)} across {result.lines.length} services</h2>
                  <p className="text-slate-600 mt-2">Your top 3 services make up {Math.round((result.lines.slice(0, 3).reduce((s, l) => s + l.cost, 0) / result.total) * 100)}% of the bill, so that's where savings matter most.</p>
                </div>
                <button onClick={() => { setResult(null); setError(""); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 h-11 text-sm font-semibold hover:bg-slate-50"><RotateCcw className="w-4 h-4" /> Check another file</button>
              </div>

              <div className="grid lg:grid-cols-2 gap-8 items-start">
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-900 mb-5">Where the money goes</h3>
                  <ul className="grid gap-3">
                    {top.map((l) => (
                      <li key={l.service} className="text-sm">
                        <div className="flex justify-between gap-3"><span className="text-slate-700 truncate">{l.service}</span><span className="font-semibold text-slate-900">{usd(l.cost)}</span></div>
                        <div className="h-2 mt-1 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-primary" style={{ width: `${(l.cost / max) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="grid gap-4">
                  {groups.slice(0, 4).map((g) => (
                    <div key={g.area} className="rounded-2xl bg-white border border-slate-200 p-5">
                      <div className="flex justify-between gap-3 items-baseline">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2"><PiggyBank className="w-4 h-4 text-primary" /> {g.area}</h3>
                        <span className="text-sm font-semibold text-slate-700">{usd(g.cost)} · {Math.round((g.cost / result.total) * 100)}%</span>
                      </div>
                      <ul className="mt-3 grid gap-1.5 text-sm">
                        {g.tips.map((t) => <li key={t} className="flex gap-2 text-slate-700"><CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />{t}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-[1fr_1.2fr] gap-8 items-start">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Get the exact savings</h3>
                  <p className="text-slate-600 mt-3">This shows where to look. Our free cost review shows exactly what to change, how much it saves each month and how much effort it takes, checked by a senior cloud engineer.</p>
                  <p className="text-sm text-slate-500 mt-4">Sending this form shares only the service totals shown here, not your file.</p>
                  <Link href="/free-cloud-cost-review" className="inline-flex items-center gap-1.5 mt-6 font-semibold text-primary">How the free cost review works <ArrowRight className="w-4 h-4" /></Link>
                </div>
                <ToolLeadForm packageName="Cloud bill check" message={summary} title="Get my free cost review" button="Send my bill summary" done="Thanks! Your bill summary is with our team." />
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
