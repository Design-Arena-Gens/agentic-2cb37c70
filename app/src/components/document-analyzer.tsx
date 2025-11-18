"use client";

import {
  FormEvent,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

type PatentDraftAnalysis = {
  extractedText: string;
  parsingWarnings: string[];
  analysis: {
    clarity_assessment: {
      summary: string;
      ambiguous_terms: {
        term: string;
        issue: string;
        rewrite_suggestion: string;
      }[];
    };
    claim_strength: {
      overall_score: number;
      gaps: {
        description: string;
        risk: string;
        remediation: string;
      }[];
      improvement_suggestions: string;
    };
    enforceability: {
      enablement_check: string;
      written_description: string;
      best_mode: string;
    };
    recommended_amendments: {
      clause: string;
      current_language: string;
      suggested_language: string;
      rationale: string;
    }[];
    prosecution_strategy: string;
  };
};

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

export function DocumentAnalyzer() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [inventorNotes, setInventorNotes] = useState("");
  const [fallbackText, setFallbackText] = useState("");
  const [analysis, setAnalysis] = useState<PatentDraftAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    startTransition(async () => {
      try {
        setError(null);
        setAnalysis(null);

        const formData = new FormData(event.currentTarget);
        if (!formData.get("file") && !formData.get("text")) {
          throw new Error("Upload a document or paste raw claim text.");
        }

        const response = await fetch("/api/patent/analyze", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? "Analysis failed");
        }

        const payload = (await response.json()) as PatentDraftAnalysis;
        setAnalysis(payload);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Document analysis failed",
        );
      }
    });
  };

  return (
    <section className="rounded-3xl border border-purple-200 bg-gradient-to-b from-white via-white to-purple-50 p-8 shadow-sm">
      <header className="flex flex-col gap-2 pb-6">
        <span className="text-sm font-semibold uppercase tracking-widest text-purple-600">
          Draft Surgeon
        </span>
        <h2 className="text-2xl font-semibold text-slate-900">
          Patent Clarity & Enforceability Audit
        </h2>
        <p className="text-sm text-slate-600">
          Upload PDF, DOCX, or raw text to diagnose ambiguity, bolster claims,
          and surface prosecution-ready amendments.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-[1fr_1fr]"
      >
        <div className="space-y-5">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Patent Document
            </span>
            <input
              ref={fileInputRef}
              name="file"
              type="file"
              accept={ACCEPTED_TYPES.join(",")}
              className="w-full rounded-xl border border-dashed border-purple-300 bg-purple-50/60 px-4 py-5 text-sm text-purple-900 shadow-inner file:mr-4 file:rounded-full file:border-0 file:bg-purple-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-200"
            />
            <span className="text-xs text-slate-400">
              Supports up to 20MB. OCR recommended for image-based PDFs.
            </span>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Inventor Notes & Caveats
            </span>
            <textarea
              name="notes"
              value={inventorNotes}
              onChange={(event) => setInventorNotes(event.target.value)}
              rows={5}
              className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm transition focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-200"
              placeholder="e.g. Claims must cover hybrid edge-cloud deployment; avoid narrow numeric ranges."
            />
          </label>
        </div>

        <div className="space-y-5">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Or Paste Claims/Text
            </span>
            <textarea
              name="text"
              value={fallbackText}
              onChange={(event) => setFallbackText(event.target.value)}
              rows={12}
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm shadow-sm transition focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-200"
              placeholder="Paste claims, specification excerpts, or invention description if no document is available."
            />
          </label>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-full bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-purple-500 focus:outline-none focus:ring focus:ring-purple-200 disabled:cursor-not-allowed disabled:bg-purple-300"
            >
              {isPending ? "Running Enforceability Check…" : "Audit Draft"}
            </button>
            <button
              type="button"
              className="text-xs font-semibold text-slate-500 underline"
              onClick={() => {
                setFallbackText("");
                setInventorNotes("");
                setAnalysis(null);
                setError(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
            >
              Reset
            </button>
          </div>
          {error ? (
            <p className="text-sm font-medium text-rose-600">{error}</p>
          ) : null}
        </div>
      </form>

      {analysis ? <AnalysisResults data={analysis} /> : null}
    </section>
  );
}

function AnalysisResults({ data }: { data: PatentDraftAnalysis }) {
  const {
    parsingWarnings,
    extractedText,
    analysis: {
      clarity_assessment,
      claim_strength,
      enforceability,
      recommended_amendments,
      prosecution_strategy,
    },
  } = data;

  return (
    <div className="mt-10 space-y-6">
      {parsingWarnings.length ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 text-sm text-amber-900">
          <p className="font-semibold">Parsing Notes</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {parsingWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <CardShell title="Clarity Assessment">
          <p className="text-sm leading-relaxed text-slate-700">
            {clarity_assessment.summary}
          </p>
          {clarity_assessment.ambiguous_terms.length ? (
            <div className="mt-4 space-y-3">
              {clarity_assessment.ambiguous_terms.map((item) => (
                <div
                  key={item.term}
                  className="rounded-xl border border-slate-200 bg-white/70 p-3"
                >
                  <p className="text-sm font-semibold text-slate-800">
                    {item.term}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{item.issue}</p>
                  <p className="mt-2 text-xs font-semibold text-purple-600">
                    Suggested: {item.rewrite_suggestion}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </CardShell>

        <CardShell title="Claim Strength">
          <p className="text-sm font-semibold text-slate-800">
            Composite Score: {Math.round(claim_strength.overall_score * 10) / 10}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {claim_strength.improvement_suggestions}
          </p>
          {claim_strength.gaps.length ? (
            <ul className="mt-4 space-y-3 text-sm">
              {claim_strength.gaps.map((gap, idx) => (
                <li
                  key={`${gap.description}-${idx}`}
                  className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-rose-900"
                >
                  <p className="font-semibold">Gap: {gap.description}</p>
                  <p className="text-xs">Risk: {gap.risk}</p>
                  <p className="mt-1 text-xs font-semibold text-rose-700">
                    Remediation: {gap.remediation}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </CardShell>

        <CardShell title="Enforceability Compliance">
          <dl className="space-y-3 text-sm text-slate-700">
            <div>
              <dt className="font-semibold text-slate-900">Enablement §112(a)</dt>
              <dd>{enforceability.enablement_check}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">
                Written Description
              </dt>
              <dd>{enforceability.written_description}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Best Mode</dt>
              <dd>{enforceability.best_mode}</dd>
            </div>
          </dl>
        </CardShell>

        <CardShell title="Recommended Amendments">
          {recommended_amendments.length ? (
            <div className="space-y-4">
              {recommended_amendments.map((amendment, idx) => (
                <div
                  key={`${amendment.clause}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-white/70 p-4"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {amendment.clause}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Current: {amendment.current_language}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-purple-600">
                    Proposed: {amendment.suggested_language}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Rationale: {amendment.rationale}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No immediate amendments required.
            </p>
          )}
        </CardShell>
      </div>

      <CardShell title="Prosecution Strategy">
        <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
          {prosecution_strategy}
        </p>
      </CardShell>

      <CardShell title="Source Excerpt">
        <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-900/80 p-4 text-xs leading-6 text-slate-100">
          {extractedText.slice(0, 5000)}
          {extractedText.length > 5000 ? "\n\n…[truncated]" : ""}
        </pre>
      </CardShell>
    </div>
  );
}

function CardShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
      <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500">
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}
