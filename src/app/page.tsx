"use client";

import { useState } from "react";
import ContractInput from "@/components/ContractInput";
import AnalysisView from "@/components/AnalysisView";
import type { ContractAnalysis } from "@/lib/types";

export default function Home() {
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze(form: FormData) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze-contract", { method: "POST", body: form });
      if (!res.ok) throw new Error("Failed to analyze contract");
      const data: ContractAnalysis = await res.json();
      setAnalysis(data);
    } catch {
      setError("Something went wrong analyzing that contract. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col flex-1 bg-background px-4 sm:px-8 py-10 sm:py-16">
      {!analysis ? (
        <div className="flex flex-col flex-1 items-center justify-center gap-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Contract Clarity</h1>
            <p className="text-foreground-muted max-w-md mx-auto">
              Paste or upload a contract and get a plain-English summary, key terms, and a risk
              flag on every clause.
            </p>
          </div>
          <ContractInput onAnalyze={handleAnalyze} loading={loading} />
          {error && (
            <p className="text-sm" style={{ color: "var(--risk-risky)" }}>
              {error}
            </p>
          )}
        </div>
      ) : (
        <>
          <AnalysisView analysis={analysis} />
          <button
            onClick={() => setAnalysis(null)}
            className="mx-auto mt-8 text-sm text-foreground-muted hover:text-foreground transition"
          >
            ← Analyze another contract
          </button>
        </>
      )}
    </div>
  );
}
