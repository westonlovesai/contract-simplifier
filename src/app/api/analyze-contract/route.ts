import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropic, MODEL, contractAnalysisSchema } from "@/lib/anthropic";
import type { ContractAnalysis } from "@/lib/types";

const INSTRUCTIONS = `You are a contract analysis assistant helping a non-lawyer understand a contract before they sign it.

Analyze the contract and return:
- contractType: what kind of agreement this is (e.g. "Freelance services agreement", "Residential lease").
- parties: the names/roles of the parties involved.
- overallRisk: "standard" if this looks like a typical, fair agreement; "unusual" if there are non-standard terms worth a second look; "risky" if there are clauses that could seriously disadvantage one party.
- summary: a 3-5 sentence plain-English summary of the most important things to know before signing — key obligations, money, duration, and anything that stands out.
- keyTerms: the important facts a reader needs at a glance (e.g. "Effective date", "Term length", "Payment amount", "Payment schedule", "Termination notice", "Renewal terms", "Governing law") — only include ones actually present in the contract.
- clauses: go through the contract's substantive clauses (skip pure boilerplate like signature blocks) and for each provide: a short title, a short verbatim excerpt (1-2 sentences) from the original text, a plain-English explanation of what it means for the reader, a riskLevel, and a one-sentence riskReason explaining why it's standard/unusual/risky.

Flag as "risky" things like: one-sided indemnification, unlimited liability, unusually long non-competes, auto-renewal with short opt-out windows, unilateral termination rights favoring one party, broad IP assignment beyond the scope of work, or arbitration clauses that waive significant rights.

This is not legal advice — write for a general reader, not a lawyer, but be precise about what the text actually says.`;

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const text = form.get("text") as string | null;
  const file = form.get("file") as File | null;

  if (!text?.trim() && !file) {
    return NextResponse.json({ error: "Provide contract text or upload a file" }, { status: 400 });
  }

  const content: Anthropic.MessageParam["content"] = [];

  if (file) {
    const bytes = Buffer.from(await file.arrayBuffer());
    content.push({
      type: "document",
      source: {
        type: "base64",
        media_type: "application/pdf",
        data: bytes.toString("base64"),
      },
    });
  } else if (text) {
    content.push({ type: "text", text: `Contract text:\n\n${text}` });
  }

  content.push({ type: "text", text: INSTRUCTIONS });

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 8000,
    output_config: {
      effort: "high",
      format: { type: "json_schema", schema: contractAnalysisSchema },
    },
    messages: [{ role: "user", content }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    return NextResponse.json({ error: "No analysis generated" }, { status: 502 });
  }

  const analysis = JSON.parse(textBlock.text) as ContractAnalysis;
  return NextResponse.json(analysis);
}
