import { NextResponse } from "next/server";
import { z } from "zod";
import { createStructuredResponse } from "@/lib/openai";
import { searchPatentsWithSerper } from "@/lib/patentSearch";

type PatentSearchAnalysis = {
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

const requestSchema = z.object({
  query: z.string().min(3),
  jurisdictions: z.array(z.string()).optional(),
  classificationCodes: z.array(z.string()).optional(),
  focusAreas: z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, jurisdictions, classificationCodes, focusAreas } =
      requestSchema.parse(body);

    const searchResults = await searchPatentsWithSerper({
      query,
      jurisdictions,
      classificationCodes,
    });

    const truncatedResults = searchResults.slice(0, 10);

    let analysis: PatentSearchAnalysis;

    try {
      analysis = await createStructuredResponse<PatentSearchAnalysis>({
        systemPrompt:
          "You are a senior patent strategist tasked with synthesizing prior art search results into actionable insights.",
        userPrompt: [
          `Search Query: ${query}`,
          jurisdictions?.length
            ? `Jurisdictions: ${jurisdictions.join(", ")}`
            : null,
          classificationCodes?.length
            ? `Classifications: ${classificationCodes.join(", ")}`
            : null,
          focusAreas?.length ? `Focus Areas: ${focusAreas.join(", ")}` : null,
          `Results: ${JSON.stringify(truncatedResults, null, 2)}`,
        ]
          .filter(Boolean)
          .join("\n"),
        schemaName: "PatentSearchAnalysis",
        schema: {
          properties: {
            opportunity_summary: { type: "string" },
            high_priority_gaps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  recommended_action: { type: "string" },
                },
                required: ["title", "description", "recommended_action"],
              },
            },
            risk_flags: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  issue: { type: "string" },
                  severity: {
                    type: "string",
                    enum: ["low", "moderate", "high"],
                  },
                  mitigation: { type: "string" },
                },
                required: ["issue", "severity", "mitigation"],
              },
            },
            competitive_landscape: { type: "string" },
          },
          required: [
            "opportunity_summary",
            "high_priority_gaps",
            "risk_flags",
            "competitive_landscape",
          ],
        },
      });
    } catch (analysisError) {
      console.warn("LLM analysis failed, returning raw results only", analysisError);
      analysis = {
        opportunity_summary:
          "LLM analysis unavailable. Review the listed patents manually for opportunity assessment.",
        high_priority_gaps: [],
        risk_flags: [],
        competitive_landscape:
          "LLM analysis unavailable. Consider refining the search query for additional competitive insights.",
      };
    }

    return NextResponse.json({
      query,
      results: truncatedResults,
      meta: analysis,
    });
  } catch (error) {
    console.error(error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request payload", details: error.flatten() },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Failed to perform patent search" },
      { status: 500 },
    );
  }
}
