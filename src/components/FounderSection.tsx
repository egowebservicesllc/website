import { Link } from "wouter";
import { Award, Cloud, Code2, Megaphone, Palette, Server } from "lucide-react";
import { BUSINESS } from "@/lib/site";

/** "Talk to the architect, not a salesperson": the specialist tracks behind every project. */
const TRACKS = [
  {
    icon: Cloud,
    title: "Cloud architecture & migration",
    who: "Certified cloud architects",
    desc: "Design, migrate and optimize workloads on Google Cloud, AWS, Azure and Oracle Cloud.",
    creds: ["Google Cloud Professional Cloud Architect", "Google Cloud Associate Cloud Engineer", "Oracle Cloud & Huawei Cloud certified"],
  },
  {
    icon: Server,
    title: "Infrastructure, DevOps & hosting",
    who: "Platform & DevOps engineers",
    desc: "Terraform, containers and Kubernetes, CI/CD, monitoring and managed hosting on cPanel/WHM and Plesk.",
    creds: ["Infrastructure as code", "Kubernetes & containers", "24/7 monitoring"],
  },
  {
    icon: Code2,
    title: "Web & app development",
    who: "Full-stack developers",
    desc: "Business websites, e-commerce, web applications and iOS & Android apps with secure cloud backends.",
    creds: ["React & modern web stacks", "APIs & integrations", "Mobile apps"],
  },
  {
    icon: Palette,
    title: "Brand & design",
    who: "Senior designers",
    desc: "Logos, brand identities and UI/UX design that carry through to every page and screen.",
    creds: ["Brand identity", "UI/UX design", "Design systems"],
  },
  {
    icon: Megaphone,
    title: "Digital marketing",
    who: "Marketing strategists",
    desc: "SEO, Google and social ads, and content, with tracking set up before any money is spent.",
    creds: ["SEO", "Google & Meta ads", "Conversion tracking"],
  },
];

export function FounderSection() {
  const years = new Date().getFullYear() - BUSINESS.foundingYear;
  return (
    <section className="py-24 bg-slate-900 text-white overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 items-end mb-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">Specialists, not generalists</p>
            <h2 className="text-3xl md:text-4xl font-bold mt-3">Talk to the expert, not a salesperson.</h2>
            <p className="text-lg text-slate-300 mt-5 leading-relaxed">
              Every project is led by a senior specialist from the right track: your first call is with someone who does the work, and every cloud design is reviewed by a certified architect before it's built.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { v: `${years}+`, l: "years in business" },
              { v: `${BUSINESS.projectsDelivered}+`, l: "projects delivered" },
              { v: "5", l: "specialist tracks" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="text-3xl font-extrabold">{s.v}</p>
                <p className="text-xs text-slate-400 mt-1">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TRACKS.map((t) => (
            <div key={t.title} className="rounded-3xl bg-white/5 border border-white/10 p-6 flex flex-col">
              <span className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center"><t.icon className="w-5 h-5" /></span>
              <p className="text-lg font-bold mt-4">{t.title}</p>
              <p className="text-sm text-blue-200">{t.who}</p>
              <p className="text-sm text-slate-300 mt-3 flex-1">{t.desc}</p>
              <ul className="mt-4 grid gap-2">
                {t.creds.map((c) => (
                  <li key={c} className="flex gap-2 text-xs text-slate-200"><Award className="w-4 h-4 text-amber-300 shrink-0" />{c}</li>
                ))}
              </ul>
            </div>
          ))}
          <div className="rounded-3xl bg-primary p-6 flex flex-col justify-between">
            <div>
              <p className="text-lg font-bold">Not sure which track you need?</p>
              <p className="text-sm text-blue-100 mt-2">Tell us what you're trying to achieve and we'll put the right specialist on the call.</p>
            </div>
            <Link href="/contact#book-a-call" className="inline-flex items-center justify-center mt-6 rounded-full bg-white text-slate-900 font-semibold px-6 py-3 hover:bg-blue-50">Book a free call</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
