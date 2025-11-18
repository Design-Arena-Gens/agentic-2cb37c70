import { NextResponse } from "next/server";
import { extractPatentText } from "@/lib/documentParser";
import { createStructuredResponse } from "@/lib/openai";
import { truncateForModel } from "@/lib/text";

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

type PatentDraftAnalysis = {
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

const structuredSchema = {
  properties: {
    clarity_assessment: {
      type: "object",
      properties: {
        summary: { type: "string" },
        ambiguous_terms: {
          type: "array",
          items: {
            type: "object",
            properties: {
              term: { type: "string" },
              issue: { type: "string" },
              rewrite_suggestion: { type: "string" },
            },
            required: ["term", "issue", "rewrite_suggestion"],
          },
        },
      },
      required: ["summary", "ambiguous_terms"],
    },
    claim_strength: {
      type: "object",
      properties: {
        overall_score: { type: "number" },
        gaps: {
          type: "array",
          items: {
            type: "object",
            properties: {
              description: { type: "string" },
              risk: { type: "string" },
              remediation: { type: "string" },
            },
            required: ["description", "risk", "remediation"],
          },
        },
        improvement_suggestions: { type: "string" },
      },
      required: ["overall_score", "gaps", "improvement_suggestions"],
    },
    enforceability: {
      type: "object",
      properties: {
        enablement_check: { type: "string" },
        written_description: { type: "string" },
        best_mode: { type: "string" },
      },
      required: ["enablement_check", "written_description", "best_mode"],
    },
    recommended_amendments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          clause: { type: "string" },
          current_language: { type: "string" },
          suggested_language: { type: "string" },
          rationale: { type: "string" },
        },
        required: [
          "clause",
          "current_language",
          "suggested_language",
          "rationale",
        ],
      },
    },
    prosecution_strategy: { type: "string" },
  },
  required: [
    "clarity_assessment",
    "claim_strength",
    "enforceability",
    "recommended_amendments",
    "prosecution_strategy",
  ],
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawText = formData.get("text");
    const inventorNotes = formData.get("notes");

    if (!(file instanceof File) && typeof rawText !== "string") {
      return NextResponse.json(
        { error: "Provide either a patent document upload or raw text." },
        { status: 400 },
      );
    }

    if (file instanceof File && file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 20 MB limit." },
        { status: 400 },
      );
    }

    let extractedText = "";
    const parsingWarnings: string[] = [];

    if (file instanceof File) {
      const { text, warnings } = await extractPatentText(file);
      extractedText = text;
      parsingWarnings.push(...warnings);
    } else if (typeof rawText === "string") {
      extractedText = rawText;
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        {
          error:
            "Unable to extract meaningful text from the provided document. Ensure the file is text-based or OCR processed.",
        },
        { status: 422 },
      );
    }

    const inventorNoteText =
      typeof inventorNotes === "string" ? inventorNotes : "";

    const prompt = [
      "You are an elite patent attorney performing a clause-by-clause assessment.",
      inventorNoteText
        ? `Inventor Highlights: ${truncateForModel(inventorNoteText, 2000)}`
        : null,
      `Patent Draft Excerpt:\n${truncateForModel(extractedText)}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const analysis = await createStructuredResponse<PatentDraftAnalysis>({
      systemPrompt:
        "Deliver granular, practitioner-grade feedback that strengthens legal enforceability while preserving broad claim scope.",
      userPrompt: prompt,
      schemaName: "PatentDraftAssessment",
      schema: structuredSchema,
    });

    return NextResponse.json({
      extractedText,
      parsingWarnings,
      analysis,
    });
  } catch (error) {
    console.error(error);

    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      {
        error: "Failed to analyze document.",
        message,
      },
      { status: 500 },
    );
  }
}
