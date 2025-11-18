import { NextResponse } from "next/server";
import { z } from "zod";
import { createStructuredResponse } from "@/lib/openai";
import { buildPromptSection, truncateForModel } from "@/lib/text";

const requestSchema = z.object({
  inventionTitle: z.string().min(3),
  inventionSummary: z.string().min(20),
  technicalField: z.string().min(3),
  targetIndustry: z.string().optional(),
  differentiators: z.array(z.string()).optional(),
  inventorNotes: z.string().optional(),
  keyComponents: z.array(z.string()).optional(),
  claimFocus: z.array(z.string()).optional(),
  priorArtReferences: z
    .array(
      z.object({
        title: z.string(),
        issue: z.string().optional(),
        summary: z.string(),
      }),
    )
    .optional(),
});

const outputSchema = {
  properties: {
    abstract: { type: "string" },
    background: { type: "string" },
    summary_of_invention: { type: "string" },
    detailed_description: { type: "string" },
    embodiments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          narrative: { type: "string" },
          advantages: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["name", "narrative", "advantages"],
      },
    },
    independent_claims: {
      type: "array",
      items: { type: "string" },
    },
    dependent_claims: {
      type: "array",
      items: { type: "string" },
    },
    method_claims: {
      type: "array",
      items: { type: "string" },
    },
    system_claims: {
      type: "array",
      items: { type: "string" },
    },
    defensive_publication_points: {
      type: "array",
      items: { type: "string" },
    },
    diagram_prompts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          prompt: { type: "string" },
        },
        required: ["title", "prompt"],
      },
    },
    examiner_rebuttal_playbook: { type: "string" },
  },
  required: [
    "abstract",
    "background",
    "summary_of_invention",
    "detailed_description",
    "embodiments",
    "independent_claims",
    "dependent_claims",
    "method_claims",
    "system_claims",
    "defensive_publication_points",
    "diagram_prompts",
    "examiner_rebuttal_playbook",
  ],
};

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

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const input = requestSchema.parse(payload);

    const prompt = [
      `# Invention Title\n${input.inventionTitle}`,
      buildPromptSection("Invention Summary", truncateForModel(input.inventionSummary)),
      buildPromptSection("Technical Field", input.technicalField),
      buildPromptSection("Target Industry", input.targetIndustry),
      buildPromptSection(
        "Differentiators",
        input.differentiators?.map((item, idx) => `${idx + 1}. ${item}`).join("\n"),
      ),
      buildPromptSection(
        "Key Components",
        input.keyComponents?.map((item, idx) => `${idx + 1}. ${item}`).join("\n"),
      ),
      buildPromptSection(
        "Claim Focus Areas",
        input.claimFocus?.map((item, idx) => `${idx + 1}. ${item}`).join("\n"),
      ),
      input.priorArtReferences?.length
        ? buildPromptSection(
            "Prior Art References",
            input.priorArtReferences
              .map(
                (ref, idx) =>
                  `${idx + 1}. ${ref.title}\n   Summary: ${ref.summary}\n   Gap: ${ref.issue ?? "n/a"}`,
              )
              .join("\n"),
          )
        : "",
      buildPromptSection("Inventor Notes", truncateForModel(input.inventorNotes ?? "", 4000)),
    ]
      .filter(Boolean)
      .join("\n\n");

    const draft = await createStructuredResponse<PatentDraftPackage>({
      systemPrompt:
        "Author a patent-ready specification with enforceable claim strategy, emphasizing broad yet defensible scope.",
      userPrompt: `${prompt}\n\nGenerate a full patent draft tailored to the details above.`,
      schemaName: "PatentDraftPackage",
      schema: outputSchema,
    });

    return NextResponse.json({
      draft,
    });
  } catch (error) {
    console.error(error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid payload", details: error.flatten() },
        { status: 400 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { error: "Failed to generate patent draft", message },
      { status: 500 },
    );
  }
}
