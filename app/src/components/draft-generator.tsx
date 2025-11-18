"use client";

import { FormEvent, useState, useTransition } from "react";

type PatentDraftPackage = {
  abstract: string;
  background: string;
  summary_of_invention: string;
  detailed_description: string;
  embodiments: {
    name: string;
    narrative: string;
    advantages: string[];
  }[];
  independent_claims: string[];
  dependent_claims: string[];
  method_claims: string[];
  system_claims: string[];
  defensive_publication_points: string[];
  diagram_prompts: {
    title: string;
    prompt: string;
  }[];
  examiner_rebuttal_playbook: string;
};

const defaultValues = {
  inventionTitle: "Adaptive Edge-Orchestrated AI Safety System",
  inventionSummary:
    "A distributed inference platform that deploys large safety models across mesh compute nodes, enabling context-aware intervention for autonomous industrial equipment.",
  technicalField: "Industrial automation, AI safety, edge computing",
  targetIndustry: "Advanced manufacturing and autonomous robotics",
  differentiators: [
    "Edge swarm coordination to meet real-time latency thresholds",
    "Policy templating engine supporting jurisdiction-specific compliance",
    "Self-auditing event ledger for tamper-proof human oversight",
  ],
  keyComponents: [
    "Safety co-processor with deterministic rollback",
    "Adaptive policy compiler ingesting regulatory updates",
    "Evidence capture pipeline with cryptographic sealing",
  ],
  claimFocus: [
    "Fail-operational architecture for autonomous actuators",
    "Predictive risk scoring integrating multimodal telemetry",
    "Cross-site fleet governance using zero trust credentials",
  ],
};

export function DraftGenerator() {
  const [formState, setFormState] = useState({
    inventionTitle: defaultValues.inventionTitle,
    inventionSummary: defaultValues.inventionSummary,
    technicalField: defaultValues.technicalField,
    targetIndustry: defaultValues.targetIndustry,
    differentiators: defaultValues.differentiators.join("\n"),
    keyComponents: defaultValues.keyComponents.join("\n"),
    claimFocus: defaultValues.claimFocus.join("\n"),
    priorArt: "",
    inventorNotes: "",
  });
  const [draft, setDraft] = useState<PatentDraftPackage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    startTransition(async () => {
      try {
        setError(null);
        setDraft(null);

        const response = await fetch("/api/patent/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inventionTitle: formState.inventionTitle,
            inventionSummary: formState.inventionSummary,
            technicalField: formState.technicalField,
            targetIndustry: formState.targetIndustry,
            differentiators: splitLines(formState.differentiators),
            keyComponents: splitLines(formState.keyComponents),
            claimFocus: splitLines(formState.claimFocus),
            inventorNotes: formState.inventorNotes,
            priorArtReferences: parsePriorArt(formState.priorArt),
          }),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? "Generation failed");
        }

        const payload = (await response.json()) as { draft: PatentDraftPackage };
        setDraft(payload.draft);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Draft generation failed",
        );
      }
    });
  };

  return (
    <section className="rounded-3xl border border-emerald-200 bg-gradient-to-b from-white via-white to-emerald-50 p-8 shadow-sm">
      <header className="flex flex-col gap-2 pb-6">
        <span className="text-sm font-semibold uppercase tracking-widest text-emerald-600">
          Draft Forge
        </span>
        <h2 className="text-2xl font-semibold text-slate-900">
          Patent Specification & Claim Studio
        </h2>
        <p className="text-sm text-slate-600">
          Convert technical breakthroughs into complete patent-ready packages
          with strategic claim hierarchy and examiner rebuttal guidance.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
        <TextField
          label="Invention Title"
          value={formState.inventionTitle}
          onChange={(value) => updateForm({ inventionTitle: value })}
        />
        <TextField
          label="Technical Field"
          value={formState.technicalField}
          onChange={(value) => updateForm({ technicalField: value })}
        />

        <TextField
          label="Target Industry"
          value={formState.targetIndustry}
          onChange={(value) => updateForm({ targetIndustry: value })}
        />
        <TextareaField
          label="Differentiators"
          hint="One per line describing patentable distinctions."
          rows={5}
          value={formState.differentiators}
          onChange={(value) => updateForm({ differentiators: value })}
        />

        <TextareaField
          className="lg:col-span-2"
          label="Invention Summary"
          hint="Provide technical depth, key problems solved, constraints, and performance requirements."
          rows={6}
          value={formState.inventionSummary}
          onChange={(value) => updateForm({ inventionSummary: value })}
        />

        <TextareaField
          label="Key Components / Modules"
          rows={5}
          value={formState.keyComponents}
          onChange={(value) => updateForm({ keyComponents: value })}
        />
        <TextareaField
          label="Claim Focus"
          rows={5}
          value={formState.claimFocus}
          onChange={(value) => updateForm({ claimFocus: value })}
        />

        <TextareaField
          label="Prior Art Citations (optional)"
          hint='Format: "US20190345678A1 - Focused on sensor fusion for robotic arms."'
          rows={5}
          value={formState.priorArt}
          onChange={(value) => updateForm({ priorArt: value })}
        />

        <TextareaField
          label="Inventor Brainstorm / Constraints"
          rows={5}
          value={formState.inventorNotes}
          onChange={(value) => updateForm({ inventorNotes: value })}
        />

        <div className="lg:col-span-2 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-emerald-500 focus:outline-none focus:ring focus:ring-emerald-200 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            {isPending ? "Authoring Patent Package…" : "Generate Draft Package"}
          </button>
          {error ? (
            <p className="text-sm font-medium text-rose-600">{error}</p>
          ) : null}
        </div>
      </form>

      {draft ? <DraftOutput data={draft} /> : null}
    </section>
  );

  function updateForm(next: Partial<typeof formState>) {
    setFormState((prev) => ({ ...prev, ...next }));
  }
}

function DraftOutput({ data }: { data: PatentDraftPackage }) {
  return (
    <div className="mt-12 space-y-8">
      <SpecificationSection title="Abstract" body={data.abstract} />
      <SpecificationSection title="Background" body={data.background} />
      <SpecificationSection
        title="Summary of the Invention"
        body={data.summary_of_invention}
      />
      <SpecificationSection
        title="Detailed Description"
        body={data.detailed_description}
      />

      <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-slate-500">
          Embodiments & Variations
        </h3>
        <div className="mt-4 space-y-5">
          {data.embodiments.map((embodiment, idx) => (
            <article
              key={embodiment.name + idx}
              className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4"
            >
              <h4 className="text-sm font-semibold text-slate-800">
                {embodiment.name}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {embodiment.narrative}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2 text-xs text-emerald-700">
                {embodiment.advantages.map((advantage) => (
                  <li
                    key={advantage}
                    className="rounded-full bg-emerald-100 px-3 py-1"
                  >
                    {advantage}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <ClaimDeck
        title="Independent Claims"
        claims={data.independent_claims}
        tone="bold"
      />
      <ClaimDeck
        title="Dependent Claims"
        claims={data.dependent_claims}
        tone="neutral"
      />
      <ClaimDeck
        title="Method Claims"
        claims={data.method_claims}
        tone="method"
      />
      <ClaimDeck
        title="System Claims"
        claims={data.system_claims}
        tone="system"
      />

      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-emerald-600">
          Defensive Publication Considerations
        </h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-emerald-800">
          {data.defensive_publication_points.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-indigo-600">
          Diagram Prompts
        </h3>
        <div className="mt-4 space-y-4">
          {data.diagram_prompts.map((diagram, idx) => (
            <article
              key={diagram.title + idx}
              className="rounded-xl border border-indigo-200 bg-white/80 p-4"
            >
              <h4 className="text-sm font-semibold text-slate-800">
                {diagram.title}
              </h4>
              <p className="mt-2 text-sm text-slate-600">{diagram.prompt}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold uppercase tracking-widest text-slate-500">
          Examiner Rebuttal Playbook
        </h3>
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {data.examiner_rebuttal_playbook}
        </p>
      </section>
    </div>
  );
}

function SpecificationSection({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
      <h3 className="text-base font-semibold uppercase tracking-widest text-slate-500">
        {title}
      </h3>
      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
        {body}
      </p>
    </section>
  );
}

function ClaimDeck({
  title,
  claims,
  tone,
}: {
  title: string;
  claims: string[];
  tone: "bold" | "neutral" | "method" | "system";
}) {
  if (!claims.length) {
    return null;
  }

  const palette: Record<"bold" | "neutral" | "method" | "system", string> = {
    bold: "border-emerald-200 bg-emerald-50/80",
    neutral: "border-slate-200 bg-white/80",
    method: "border-amber-200 bg-amber-50/80",
    system: "border-sky-200 bg-sky-50/80",
  } as const;

  return (
    <section className={`rounded-2xl p-6 shadow-sm ${palette[tone]}`}>
      <h3 className="text-base font-semibold uppercase tracking-widest text-slate-600">
        {title}
      </h3>
      <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
        {claims.map((claim, idx) => (
          <li key={idx} className="rounded-xl border border-white/80 bg-white/90 p-4 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">
              Claim {idx + 1}
            </span>
            <p className="mt-2 whitespace-pre-line">{claim}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-200"
      />
    </label>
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
        className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-200"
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

function parsePriorArt(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [ref, ...summaryParts] = line.split(" - ");
      return {
        title: ref ?? line,
        summary: summaryParts.join(" - ") || "No summary provided",
      };
    });
}
