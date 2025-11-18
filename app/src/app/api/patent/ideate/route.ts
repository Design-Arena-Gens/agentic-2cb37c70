import { NextResponse } from "next/server";
import { z } from "zod";
import { createStructuredResponse } from "@/lib/openai";
import { buildPromptSection, truncateForModel } from "@/lib/text";

const requestSchema = z.object({
  technologyFocus: z.string().min(3),
  problemStatements: z.array(z.string()).min(1),
  desiredOutcomes: z.array(z.string()).optional(),
  constraints: z.array(z.string()).optional(),
  existingApproaches: z.array(z.string()).optional(),
  riskTolerance: z.enum(["conservative", "balanced", "aggressive"]).default(
    "balanced",
  ),
});

const outputSchema = {
  properties: {
    frontier_research: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          rationale: { type: "string" },
          experiments: { type: "string" },
        },
        required: ["question", "rationale", "experiments"],
      },
    },
    novel_elements: {
      type: "array",
      items: {
        type: "object",
        properties: {
          concept: { type: "string" },
          differentiation: { type: "string" },
          enablement_requirements: { type: "string" },
        },
        required: ["concept", "differentiation", "enablement_requirements"],
      },
    },
    embodiment_library: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          overview: { type: "string" },
          claim_hooks: { type: "string" },
          implementation_notes: { type: "string" },
        },
        required: ["name", "overview", "claim_hooks", "implementation_notes"],
      },
    },
    diligence_checklist: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "frontier_research",
    "novel_elements",
    "embodiment_library",
    "diligence_checklist",
  ],
};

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

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const input = requestSchema.parse(payload);

    const prompt = [
      buildPromptSection("Technology Focus", input.technologyFocus),
      buildPromptSection(
        "Problem Statements",
        input.problemStatements.map((item, idx) => `${idx + 1}. ${item}`).join("\n"),
      ),
      buildPromptSection(
        "Desired Outcomes",
        input.desiredOutcomes?.map((item, idx) => `${idx + 1}. ${item}`).join("\n"),
      ),
      buildPromptSection(
        "Constraints",
        input.constraints?.map((item, idx) => `${idx + 1}. ${item}`).join("\n"),
      ),
      buildPromptSection(
        "Existing Approaches",
        input.existingApproaches
          ?.map((item, idx) => `${idx + 1}. ${truncateForModel(item, 600)}`)
          .join("\n"),
      ),
      buildPromptSection("Risk Tolerance", input.riskTolerance),
    ]
      .filter(Boolean)
      .join("\n\n");

    const ideation = await createStructuredResponse<IdeationPackage>({
      systemPrompt:
        "Serve as a hybrid of lead inventor, technical diligence partner, and patent strategist. Propose defensible innovation angles that create clear claim hooks.",
      userPrompt: `${prompt}\n\nProduce actionable innovation vectors, engineering diligence, and claim leverage points.`,
      schemaName: "PatentInnovationPackage",
      schema: outputSchema,
    });

    return NextResponse.json({ ideation });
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
      { error: "Failed to ideate novel elements", message },
      { status: 500 },
    );
  }
}
