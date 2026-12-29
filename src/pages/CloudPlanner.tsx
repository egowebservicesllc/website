import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowDown, ArrowLeft, ArrowRight, CheckCircle2, Cloud, Globe2, Printer, RotateCcw, ShieldCheck, Users } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Layout } from "@/components/layout/Layout";
import { ToolLeadForm } from "@/components/ToolLeadForm";
import { cn } from "@/lib/utils";
import { CLOUD_NAMES, QUESTIONS, buildPlan, planSummary, rangeText, type Answers } from "@/lib/planner";

type Draft = { [K in keyof Answers]?: Answers[K] };

export default function CloudPlanner() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Draft>({});
  const done = step >= QUESTIONS.length;
  const answers = a as Answers;
  const plan = useMemo(() => (done ? buildPlan(answers) : null), [done, answers]);
  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  const pick = (v: string) => {
    setA((prev) => ({ ...prev, [q.id]: v }));
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Layout>
      <Seo path="/design-my-cloud" />
      <section className="bg-slate-50 border-b border-slate-200 pt-16 pb-12 md:pt-24 md:pb-16 print:hidden">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Free tool · Google Cloud, AWS & Azure</p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-3">Design my cloud</h1>
          <p className="text-lg text-slate-600 mt-4 max-w-2xl mx-auto">Answer five quick questions and get a reference architecture, a suggested region and a rough monthly budget, built on the same patterns our certified architects use.</p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          {!done && (
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between text-sm text-slate-500 mb-3">
                <span>Question {step + 1} of {QUESTIONS.length}</span>
                {step > 0 && <button onClick={() => setStep((s) => s - 1)} className="inline-flex items-center gap-1 font-medium hover:text-slate-900"><ArrowLeft className="w-4 h-4" /> Back</button>}
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-8"><div className="h-full bg-primary transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} /></div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">{q.q}</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {q.options.map((o) => (
                  <button key={o.v} onClick={() => pick(o.v)}
                    className={cn("text-left rounded-2xl border bg-white p-5 hover:border-primary hover:shadow-md transition", a[q.id as keyof Answers] === o.v ? "border-primary ring-2 ring-primary/20" : "border-slate-200")}>
                    <span className="block font-semibold text-slate-900">{o.t}</span>
                    {o.d && <span className="block text-sm text-slate-500 mt-1">{o.d}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plan && (
            <div className="grid gap-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-primary">Your cloud plan</p>
                  <h2 className="text-3xl font-extrabold text-slate-900 mt-1">{CLOUD_NAMES[plan.cloud]} reference architecture</h2>
                  <p className="text-slate-600 mt-2 max-w-2xl">{plan.cloudReason}</p>
                </div>
                <div className="flex gap-2 print:hidden">
                  <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 h-11 text-sm font-semibold hover:bg-slate-50"><Printer className="w-4 h-4" /> Save as PDF</button>
                  <button onClick={() => { setStep(0); setA({}); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 h-11 text-sm font-semibold hover:bg-slate-50"><RotateCcw className="w-4 h-4" /> Start over</button>
                </div>
              </div>

              <div className="grid lg:grid-cols-[1.3fr_1fr] gap-8 items-start">
                {/* Diagram */}
                <ol className="grid gap-0" aria-label="Architecture, from your users to your data">
                  <li className="flex flex-col items-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-5 py-2 text-sm font-semibold"><Users className="w-4 h-4" /> Your customers</div>
                    <ArrowDown className="w-5 h-5 text-slate-300 my-1" aria-hidden="true" />
                  </li>
                  {plan.layers.map((l, i) => (
                    <li key={l.title} className="flex flex-col items-center">
                      <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
                        <div className="flex items-start gap-3">
                          <span className="w-8 h-8 shrink-0 rounded-lg bg-blue-50 text-primary text-sm font-bold flex items-center justify-center">{i + 1}</span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{l.title}</p>
                            <p className="font-bold text-slate-900">{l.service}</p>
                            <p className="text-sm text-slate-600 mt-1">{l.why}</p>
                          </div>
                        </div>
                      </div>
                      {i < plan.layers.length - 1 && <ArrowDown className="w-5 h-5 text-slate-300 my-1" aria-hidden="true" />}
                    </li>
                  ))}
                </ol>

                {/* Summary */}
                <div className="grid gap-4 lg:sticky lg:top-28">
                  <div className="rounded-2xl bg-slate-900 text-white p-6">
                    <p className="text-sm text-slate-300">Rough monthly cloud cost</p>
                    <p className="text-3xl font-extrabold mt-1">{rangeText(plan.monthly)}</p>
                    <p className="text-xs text-slate-400 mt-2">A planning range for the cloud bill only, not a quote. Your real cost depends on usage; a free review gives you an exact figure.</p>
                  </div>
                  <div className="rounded-2xl bg-white border border-slate-200 p-6 grid gap-3 text-sm">
                    <p className="flex gap-2"><Globe2 className="w-5 h-5 text-primary shrink-0" /><span><span className="font-semibold text-slate-900">Suggested region: </span>{plan.region}</span></p>
                    <p className="flex gap-2"><ShieldCheck className="w-5 h-5 text-primary shrink-0" /><span><span className="font-semibold text-slate-900">Availability: </span>{plan.highAvailability ? "multi-zone, with a standby database" : "single zone with daily backups (easy to upgrade later)"}</span></p>
                    <ul className="grid gap-2 pt-2 border-t border-slate-100">
                      {plan.extras.map((x) => <li key={x} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /><span className="text-slate-700">{x}</span></li>)}
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-blue-50 border border-blue-100 p-6">
                    <p className="text-sm font-semibold text-primary flex items-center gap-2"><Cloud className="w-4 h-4" /> Recommended next step</p>
                    <p className="font-bold text-slate-900 mt-1">{plan.nextStep.label}</p>
                    <p className="text-sm text-slate-700 mt-1">{plan.nextStep.text}</p>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-[1fr_1.2fr] gap-8 items-start print:hidden">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Want an architect to check it?</h3>
                  <p className="text-slate-600 mt-3">Send this plan to our team. A certified cloud architect reviews it against your real systems and replies with what to change, what it would cost to build and how long it takes.</p>
                  <ul className="mt-5 grid gap-2 text-slate-700">
                    {["Reviewed by a person, not a bot", "Free, with no obligation", "Google Cloud Partner: we'll tell you if migration funding applies"].map((x) => (
                      <li key={x} className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" />{x}</li>
                    ))}
                  </ul>
                  <Link href="/solutions" className="inline-flex items-center gap-1.5 mt-6 font-semibold text-primary">See full solution blueprints <ArrowRight className="w-4 h-4" /></Link>
                </div>
                <ToolLeadForm packageName="Design my cloud" message={() => planSummary(answers, plan)} title="Get my plan reviewed" button="Send my plan to an architect" done="Thanks! Your plan is with our team." />
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
