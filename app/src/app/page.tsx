import { DocumentAnalyzer } from "@/components/document-analyzer";
import { DraftGenerator } from "@/components/draft-generator";
import { PatentSearchPanel } from "@/components/patent-search-panel";
import { StrategyWorkshop } from "@/components/strategy-workshop";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pb-24 pt-16 md:px-10 lg:px-12">
        <Hero />
        <PatentSearchPanel />
        <div className="grid gap-12">
          <DocumentAnalyzer />
          <StrategyWorkshop />
          <DraftGenerator />
        </div>
      </main>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 px-8 py-12 text-white shadow-xl sm:px-12 lg:px-16">
      <div className="absolute left-1/2 top-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/20 blur-3xl" />
      <div className="absolute right-8 top-8 -z-10 h-32 w-32 rounded-full bg-emerald-500/20 blur-2xl" />

      <div className="max-w-3xl space-y-6">
        <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
          AI Patent Writer • Strategic Prior-Art Partner
        </span>
        <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
          Draft, analyze, and future-proof inventions with an agentic patent
          strategist.
        </h1>
        <p className="text-base leading-relaxed text-slate-200 sm:text-lg">
          Agentic IP Analyst unifies prior art reconnaissance, enforceability
          diagnostics, and invention co-design into one workspace. Surface gaps,
          craft airtight claims, and hand counsel a prosecution-ready dossier.
        </p>
        <div className="flex flex-wrap gap-4 pt-4 text-sm font-medium text-slate-100">
          <Badge label="Prior art radar across USPTO, WIPO, Google Patents" />
          <Badge label="LLM-powered enforceability teardown" />
          <Badge label="Multi-embodiment ideation & claim playbooks" />
        </div>
      </div>
      <dl className="mt-10 grid gap-6 sm:grid-cols-3">
        <HeroMetric value="90%+" label="Attorney-ready claim coverage" />
        <HeroMetric value="4x" label="Faster specification drafting" />
        <HeroMetric value="360°" label="Innovation diligence scorecard" />
      </dl>
    </section>
  );
}

function Badge({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-white/30 bg-white/10 px-4 py-1">
      {label}
    </span>
  );
}

function HeroMetric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white shadow-inner backdrop-blur">
      <p className="text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-200">
        {label}
      </p>
    </div>
  );
}
