"use client";

import { FormEvent, useState, useTransition } from "react";

type IdeationPackage = {
  frontier_research: {
    question: string;
    rationale: string;
    experiments: string;
  }[];
  novel_elements: {
    concept: string;
    differentiation: string;
    enablement_requirements: string;
  }[];
  embodiment_library: {
    name: string;
    overview: string;
    claim_hooks: string;
    implementation_notes: string;
  }[];
  diligence_checklist: string[];
};

const defaults = {
  technologyFocus:
    "Generative AI co-pilots orchestrating industrial robotics fleets",
  problemStatements: [
    "Need to ensure safe intervention when generative models hallucinate control sequences.",
    "Desire to reduce downtime during compliance audits across multi-jurisdiction deployments.",
  ],
  desiredOutcomes: [
    "Widen defensible moat around adaptive safety orchestration.",
    "Surface data-centric differentiators that increase claim breadth.",
  ],
};

export function StrategyWorkshop() {
  const [formState, setFormState] = useState({
    technologyFocus: defaults.technologyFocus,
    problemStatements: defaults.problemStatements.join("\n"),
    desiredOutcomes: defaults.desiredOutcomes.join("\n"),
    constraints: "",
    existingApproaches: "",
    riskTolerance: "balanced",
  });
  const [packageResult, setPackageResult] = useState<IdeationPackage | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    startTransition(async () => {
      try {
        setError(null);
        setPackageResult(null);

        const response = await fetch("/api/patent/ideate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            technologyFocus: formState.technologyFocus,
            problemStatements: splitLines(formState.problemStatements),
            desiredOutcomes: splitLines(formState.desiredOutcomes),
            constraints: splitLines(formState.constraints),
            existingApproaches: splitLines(formState.existingApproaches),
            riskTolerance: formState.riskTolerance,
          }),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? "Strategic ideation failed");
        }

        const payload = (await response.json()) as { ideation: IdeationPackage };
        setPackageResult(payload.ideation);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Strategic ideation failed",
        );
      }
    });
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/70 p-8 shadow-sm backdrop-blur">
      <header className="flex flex-col gap-2 pb-6">
        <span className="text-sm font-semibold uppercase tracking-widest text-slate-600">
          Strategy Lab
        </span>
        <h2 className="text-2xl font-semibold text-slate-900">
          Research Deep-Dive & Embodiment Brainstorm
        </h2>
        <p className="text-sm text-slate-600">
          Frame technical problems, explore frontier research vectors, and draft
          multiple embodiments that widen claim coverage.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
        <TextareaField
          label="Technology Focus"
          rows={3}
          value={formState.technologyFocus}
          onChange={(value) => updateForm({ technologyFocus: value })}
        />
        <TextareaField
          label="Problem Statements"
          hint="One per line describing limiting factors, failure modes, or adoption blockers."
          rows={4}
          value={formState.problemStatements}
          onChange={(value) => updateForm({ problemStatements: value })}
        />
        <TextareaField
          label="Desired Outcomes"
          rows={4}
          value={formState.desiredOutcomes}
          onChange={(value) => updateForm({ desiredOutcomes: value })}
        />
        <TextareaField
          label="Constraints"
          rows={4}
          value={formState.constraints}
          onChange={(value) => updateForm({ constraints: value })}
        />
        <TextareaField
          className="lg:col-span-2"
          label="Existing Approaches / Competitor Angles"
          rows={5}
          value={formState.existingApproaches}
          onChange={(value) => updateForm({ existingApproaches: value })}
        />
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Risk Tolerance
          </span>
          <select
            value={formState.riskTolerance}
            onChange={(event) => updateForm({ riskTolerance: event.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            <option value="conservative">Conservative</option>
            <option value="balanced">Balanced</option>
            <option value="aggressive">Aggressive</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-slate-800 focus:outline-none focus:ring focus:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            {isPending ? "Synthesizing Innovation Matrix…" : "Generate Strategy Pack"}
          </button>
        </div>
      </form>

      {error ? (
        <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>
      ) : null}

      {packageResult ? <StrategyOutput data={packageResult} /> : null}
    </section>
  );

  function updateForm(next: Partial<typeof formState>) {
    setFormState((prev) => ({ ...prev, ...next }));
  }
}

function StrategyOutput({ data }: { data: IdeationPackage }) {
  return (
    <div className="mt-10 space-y-7">
      <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-slate-500">
          Frontier Research Questions
        </h3>
        <div className="mt-4 space-y-4">
          {data.frontier_research.map((item, idx) => (
            <article
              key={item.question + idx}
              className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4"
            >
              <h4 className="text-sm font-semibold text-slate-800">
                {item.question}
              </h4>
              <p className="mt-2 text-sm text-slate-600">{item.rationale}</p>
              <p className="mt-3 text-xs font-semibold text-slate-700">
                Experiment Track: {item.experiments}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-slate-500">
          Novel Elements & Differentiators
        </h3>
        <div className="mt-4 space-y-4">
          {data.novel_elements.map((element, idx) => (
            <article
              key={element.concept + idx}
              className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4"
            >
              <h4 className="text-sm font-semibold text-emerald-800">
                {element.concept}
              </h4>
              <p className="mt-2 text-sm text-emerald-700">
                Differentiation: {element.differentiation}
              </p>
              <p className="mt-2 text-xs text-emerald-700">
                Enablement Evidence Needed: {element.enablement_requirements}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-slate-500">
          Embodiment Library
        </h3>
        <div className="mt-4 space-y-4">
          {data.embodiment_library.map((embodiment, idx) => (
            <article
              key={embodiment.name + idx}
              className="rounded-xl border border-sky-200 bg-sky-50/80 p-4"
            >
              <h4 className="text-sm font-semibold text-sky-800">
                {embodiment.name}
              </h4>
              <p className="mt-2 text-sm text-sky-700">{embodiment.overview}</p>
              <p className="mt-2 text-xs font-semibold text-sky-700">
                Claim Hooks: {embodiment.claim_hooks}
              </p>
              <p className="mt-2 text-xs text-sky-700">
                Implementation Notes: {embodiment.implementation_notes}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-slate-500">
          Diligence Checklist
        </h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
          {data.diligence_checklist.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  rows = 4,
  hint,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </span>
      <textarea
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm transition focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
      />
      {hint ? <p className="text-xs text-slate-400">{hint}</p> : null}
    </label>
  );
}

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}
