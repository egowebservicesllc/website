import { useMemo, useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Printer, RotateCcw, ShieldCheck } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Layout } from "@/components/layout/Layout";
import { ToolLeadForm } from "@/components/ToolLeadForm";
import { cn } from "@/lib/utils";
import { PILLARS, QUESTIONS, healthSummary, nextStep, scoreHealth, type Answers } from "@/lib/healthcheck";

const tone = (s: number) => (s >= 85 ? "text-green-700" : s >= 70 ? "text-emerald-600" : s >= 50 ? "text-amber-600" : "text-red-600");
const bar = (s: number) => (s >= 85 ? "bg-green-600" : s >= 70 ? "bg-emerald-500" : s >= 50 ? "bg-amber-500" : "bg-red-500");

export default function HealthCheck() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({});
  const done = step >= QUESTIONS.length;
  const result = useMemo(() => (done ? scoreHealth(a) : null), [done, a]);
  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];
  const pillar = PILLARS.find((p) => p.id === q.pillar)!;

  const pick = (s: number) => {
    setA((prev) => ({ ...prev, [q.id]: s }));
    setStep((x) => x + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = result ? nextStep(result) : null;

  return (
    <Layout>
      <Seo path="/cloud-health-check" />
      <section className="bg-slate-50 border-b border-slate-200 pt-16 pb-12 md:pt-24 md:pb-16 print:hidden">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Free tool · Google Cloud, AWS & Azure</p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-3">Cloud health check</h1>
          <p className="text-lg text-slate-600 mt-4 max-w-2xl mx-auto">Twelve quick questions across the six areas cloud architects review: security, reliability, cost, operations, performance and data. Get a score and a prioritised fix list in 3 minutes.</p>
          <p className="text-sm text-slate-500 mt-3">No sign-up, no access to your account. Your answers stay in your browser.</p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          {!done && (
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between text-sm text-slate-500 mb-3">
                <span>Question {step + 1} of {QUESTIONS.length} · <span className="font-semibold text-primary">{pillar.label}</span></span>
                {step > 0 && <button onClick={() => setStep((s) => s - 1)} className="inline-flex items-center gap-1 font-medium hover:text-slate-900"><ArrowLeft className="w-4 h-4" /> Back</button>}
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-8"><div className="h-full bg-primary transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} /></div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">{q.q}</h2>
              <div className="grid gap-3">
                {q.options.map((o) => (
                  <button key={o.t} onClick={() => pick(o.s)}
                    className={cn("text-left rounded-2xl border bg-white p-5 font-semibold text-slate-900 hover:border-primary hover:shadow-md transition", a[q.id] === o.s ? "border-primary ring-2 ring-primary/20" : "border-slate-200")}>
                    {o.t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {result && next && (
            <div className="grid gap-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-primary">Your cloud health score</p>
                  <p className="mt-1"><span className={cn("text-6xl font-extrabold", tone(result.overall))}>{result.overall}</span><span className="text-2xl font-bold text-slate-400">/100</span></p>
                  <p className={cn("text-xl font-bold mt-1", tone(result.overall))}>{result.grade}</p>
                </div>
                <div className="flex gap-2 print:hidden">
                  <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 h-11 text-sm font-semibold hover:bg-slate-50"><Printer className="w-4 h-4" /> Save as PDF</button>
                  <button onClick={() => { setStep(0); setA({}); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 h-11 text-sm font-semibold hover:bg-slate-50"><RotateCcw className="w-4 h-4" /> Start over</button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.pillars.map((p) => (
                  <div key={p.id} className="rounded-2xl bg-white border border-slate-200 p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-bold text-slate-900">{p.label}</p>
                      <p className={cn("text-2xl font-extrabold", tone(p.score))}>{p.score}</p>
                    </div>
                    <div className="h-2 mt-3 rounded-full bg-slate-100 overflow-hidden"><div className={cn("h-full rounded-full", bar(p.score))} style={{ width: `${Math.max(4, p.score)}%` }} /></div>
                    <p className="text-xs text-slate-500 mt-2">{PILLARS.find((x) => x.id === p.id)?.desc}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8">
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  {result.risks.length ? <AlertTriangle className="w-6 h-6 text-amber-500" /> : <ShieldCheck className="w-6 h-6 text-green-600" />}
                  {result.risks.length ? `Your fix list (${result.risks.length})` : "No major risks flagged"}
                </h2>
                {result.risks.length ? (
                  <ol className="mt-5 grid gap-4">
                    {result.risks.map((r, i) => (
                      <li key={r.q} className="flex gap-4">
                        <span className={cn("w-8 h-8 shrink-0 rounded-lg text-sm font-bold flex items-center justify-center", r.points === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700")}>{i + 1}</span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{r.pillar}{r.points === 0 ? " · high priority" : ""}</p>
                          <p className="font-semibold text-slate-900">{r.fix}</p>
                          <p className="text-sm text-slate-500 mt-0.5">{r.q}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-slate-600 mt-3">Your answers suggest a well-run setup. A periodic architecture review keeps it that way as you grow.</p>
                )}
              </div>

              <div className="rounded-2xl bg-blue-50 border border-blue-100 p-6 print:hidden">
                <p className="text-sm font-semibold text-primary">Recommended next step</p>
                <p className="font-bold text-slate-900 mt-1">{next.label}</p>
                <p className="text-slate-700 mt-1">{next.text}</p>
                <Link href={next.href} className="inline-flex items-center gap-1.5 mt-3 font-semibold text-primary">{next.href.startsWith("/checkout") ? "See the package" : "Learn more"} <ArrowRight className="w-4 h-4" /></Link>
              </div>

              <div className="grid md:grid-cols-[1fr_1.2fr] gap-8 items-start print:hidden">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Get your results reviewed</h3>
                  <p className="text-slate-600 mt-3">Send this scorecard to a certified cloud architect. We reply with what to fix first, how long it takes and what it would cost, with no obligation.</p>
                  <ul className="mt-5 grid gap-2 text-slate-700">
                    {["Reviewed by a person, not a bot", "Works for Google Cloud, AWS and Azure", "Free, with no obligation"].map((x) => (
                      <li key={x} className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" />{x}</li>
                    ))}
                  </ul>
                  <p className="text-xs text-slate-500 mt-5">This is a self-assessment based on the areas covered by the AWS Well-Architected, Google Cloud Architecture and Azure Well-Architected frameworks. It isn't an audit.</p>
                </div>
                <ToolLeadForm packageName="Cloud health check" message={() => healthSummary(a, result)} title="Send my scorecard to an architect" button="Send my scorecard" done="Thanks! Your scorecard is with our team." />
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
