"use client";

import { useState, useTransition } from "react";

type PatentSearchResult = {
  title: string;
  link: string;
  publicationNumber: string;
  publicationDate?: string;
  assignees: string[];
  inventors: string[];
  abstractSnippet: string;
  score: number;
};

type PatentSearchMeta = {
  opportunity_summary: string;
  high_priority_gaps: {
    title: string;
    description: string;
    recommended_action: string;
  }[];
  risk_flags: {
    issue: string;
    severity: "low" | "moderate" | "high";
    mitigation: string;
  }[];
  competitive_landscape: string;
};

export function PatentSearchPanel() {
  const [query, setQuery] = useState("generative AI content moderation");
  const [jurisdictions, setJurisdictions] = useState("US, EPO");
  const [classificationCodes, setClassificationCodes] =
    useState("G06F16/9535");
  const [focusAreas, setFocusAreas] = useState(
    "policy enforcement, real-time classification, human-in-the-loop",
  );
  const [results, setResults] = useState<PatentSearchResult[]>([]);
  const [meta, setMeta] = useState<PatentSearchMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSearch = () => {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/patent/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            jurisdictions: parseList(jurisdictions),
            classificationCodes: parseList(classificationCodes),
            focusAreas: parseList(focusAreas),
          }),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? "Search failed");
        }

        const payload = (await response.json()) as {
          results: PatentSearchResult[];
          meta: PatentSearchMeta;
        };

        setResults(payload.results);
        setMeta(payload.meta);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Unexpected search failure",
        );
      }
    });
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/60 p-8 shadow-sm backdrop-blur">
      <header className="flex flex-col gap-2 pb-6">
        <span className="text-sm font-semibold uppercase tracking-widest text-sky-600">
          Prior Art Radar
        </span>
        <h2 className="text-2xl font-semibold text-slate-900">
          Intelligent Patent Landscape Explorer
        </h2>
        <p className="text-sm text-slate-600">
          Aggregate USPTO, WIPO, and Google Patents hits, then distill risks,
          whitespace, and prosecution priorities in seconds.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <TextInput
          label="Search Query"
          value={query}
          onChange={setQuery}
          placeholder="e.g. adaptive edge AI inference for industrial robotics"
        />
        <TextInput
          label="Jurisdictions"
          value={jurisdictions}
          onChange={setJurisdictions}
          placeholder="US, EPO, JP"
        />
        <TextInput
          label="CPC/IPC Classes"
          value={classificationCodes}
          onChange={setClassificationCodes}
          placeholder="G06F21/55, H04L63/14"
        />
        <TextInput
          label="Strategic Focus"
          value={focusAreas}
          onChange={setFocusAreas}
          placeholder="compliance automation, multimodal sensing"
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          onClick={handleSearch}
          className="inline-flex items-center gap-2 rounded-full bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-sky-500 focus:outline-none focus:ring focus:ring-sky-200 disabled:cursor-not-allowed disabled:bg-sky-300"
          disabled={isPending}
        >
          {isPending ? "Scanning Patents…" : "Run Landscape Scan"}
        </button>
        {error ? (
          <p className="text-sm text-rose-600">{error}</p>
        ) : null}
      </div>

      {meta ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <InsightCard title="Opportunity Summary" body={meta.opportunity_summary} />
          <InsightCard
            title="Competitive Landscape"
            body={meta.competitive_landscape}
          />
          <ListCard
            title="High-Priority Gaps"
            items={meta.high_priority_gaps.map((gap) => ({
              heading: gap.title,
              body: gap.description,
              footer: `Action → ${gap.recommended_action}`,
            }))}
          />
          <ListCard
            title="Risk Flags"
            items={meta.risk_flags.map((flag) => ({
              heading: `${flag.issue} (${flag.severity.toUpperCase()})`,
              body: flag.mitigation,
            }))}
          />
        </div>
      ) : null}

      {results.length ? (
        <div className="mt-10 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Dossier-Ready Prior Art Hits
          </h3>
          <div className="space-y-4">
            {results.map((patent) => (
              <article
                key={patent.publicationNumber}
                className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <a
                    href={patent.link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-base font-semibold text-sky-700 hover:text-sky-500"
                  >
                    {patent.title}
                  </a>
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                    Score {Math.round(patent.score * 100)}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {patent.abstractSnippet || "No abstract available."}
                </p>
                <dl className="mt-4 grid gap-4 text-xs text-slate-500 sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-slate-700">
                      Publication
                    </dt>
                    <dd>{patent.publicationNumber}</dd>
                    {patent.publicationDate ? (
                      <dd>{patent.publicationDate}</dd>
                    ) : null}
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-700">Assignees</dt>
                    <dd>{patent.assignees.join(", ") || "Unknown"}</dd>
                    <dt className="mt-2 font-semibold text-slate-700">
                      Inventors
                    </dt>
                    <dd>{patent.inventors.join(", ") || "Unknown"}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      ) : meta ? (
        <p className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white/70 p-6 text-sm text-slate-500">
          No live patent records were retrieved. Adjust your query or configure{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
            SERPER_API_KEY
          </code>{" "}
          for real-time Google Patents coverage.
        </p>
      ) : null}
    </section>
  );
}

function parseList(value: string) {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="group flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 group-focus-within:text-sky-600">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
      />
    </label>
  );
}

function InsightCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
      <h4 className="text-sm font-semibold uppercase tracking-widest text-slate-500">
        {title}
      </h4>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
        {body}
      </p>
    </div>
  );
}

function ListCard({
  title,
  items,
}: {
  title: string;
  items: { heading: string; body: string; footer?: string }[];
}) {
  if (!items.length) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/70 p-5">
      <h4 className="text-sm font-semibold uppercase tracking-widest text-slate-500">
        {title}
      </h4>
      <ul className="mt-4 space-y-4 text-sm text-slate-600">
        {items.map((item) => (
          <li
            key={item.heading}
            className="rounded-xl border border-slate-200/70 bg-white/60 p-4 shadow-sm"
          >
            <p className="font-semibold text-slate-800">{item.heading}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {item.body}
            </p>
            {item.footer ? (
              <p className="mt-2 text-xs font-semibold text-sky-600">
                {item.footer}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
