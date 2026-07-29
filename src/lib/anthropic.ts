import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic();

export const MODEL = "claude-opus-4-8";

const keyTermSchema = {
  type: "object",
  properties: {
    label: { type: "string" },
    value: { type: "string" },
  },
  required: ["label", "value"],
  additionalProperties: false,
};

const clauseSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    originalExcerpt: { type: "string" },
    plainEnglish: { type: "string" },
    riskLevel: { type: "string", enum: ["standard", "unusual", "risky"] },
    riskReason: { type: "string" },
  },
  required: ["title", "originalExcerpt", "plainEnglish", "riskLevel", "riskReason"],
  additionalProperties: false,
};

export const contractAnalysisSchema = {
  type: "object",
  properties: {
    contractType: { type: "string" },
    parties: { type: "array", items: { type: "string" } },
    overallRisk: { type: "string", enum: ["standard", "unusual", "risky"] },
    summary: { type: "string" },
    keyTerms: { type: "array", items: keyTermSchema },
    clauses: { type: "array", items: clauseSchema },
  },
  required: ["contractType", "parties", "overallRisk", "summary", "keyTerms", "clauses"],
  additionalProperties: false,
};
