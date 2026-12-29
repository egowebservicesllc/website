import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { attributionSummary } from "@/lib/ads";
import { trackLead } from "@/lib/track";
import { BUSINESS } from "@/lib/site";

/**
 * Short lead form under the free tools. Sends the tool's result with the lead
 * so the team replies about the visitor's actual plan or bill.
 */
export function ToolLeadForm({ packageName, message, title, button, done }: { packageName: string; message: () => string; title: string; button: string; done: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || "").trim();
    if (v("company_website")) return setState("done");
    setState("sending");
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v("name"),
          email: v("email"),
          company: v("company") || undefined,
          message: `${message()}${v("note") ? `\n\nNote from the visitor: ${v("note")}` : ""}`,
          services: ["Cloud Consulting & Migration"],
          serviceId: "consulting",
          package: packageName,
          page: window.location.pathname,
          source: attributionSummary() || undefined,
        }),
      });
      if (!r.ok) throw new Error(String(r.status));
      trackLead("lead_magnet", { offer: packageName, services: "Cloud Consulting & Migration" });
      setState("done");
    } catch {
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div className="rounded-3xl bg-green-50 border border-green-200 p-8 text-center" role="status">
        <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-600" />
        <p className="text-lg font-semibold text-slate-900">{done}</p>
        <p className="text-slate-600 mt-2">A cloud architect replies within {BUSINESS.responseTime}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="min-w-0 rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-900/5 p-6 md:p-8 grid gap-4">
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="grid gap-1.5 text-sm font-medium text-slate-900 min-w-0"><span>Name</span><input name="name" required autoComplete="name" className="w-full min-w-0 h-12 rounded-xl border border-slate-200 px-4 font-normal focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-900 min-w-0"><span>Work email</span><input name="email" type="email" required autoComplete="email" className="w-full min-w-0 h-12 rounded-xl border border-slate-200 px-4 font-normal focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium text-slate-900"><span>Company <span className="text-slate-500 font-normal">(optional)</span></span><input name="company" autoComplete="organization" className="w-full min-w-0 h-12 rounded-xl border border-slate-200 px-4 font-normal focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
      <label className="grid gap-1.5 text-sm font-medium text-slate-900"><span>Anything we should know? <span className="text-slate-500 font-normal">(optional)</span></span><textarea name="note" rows={3} className="rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
      <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button disabled={state === "sending"} className="h-12 rounded-full bg-primary text-white font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-70">
        {state === "sending" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} {button}
      </button>
      {state === "error" && <p className="text-sm text-red-600" role="alert">Something went wrong. Please try again or email {BUSINESS.email}.</p>}
      <p className="text-xs text-slate-500">Free and no obligation. We only use your details to reply to you.</p>
    </form>
  );
}
