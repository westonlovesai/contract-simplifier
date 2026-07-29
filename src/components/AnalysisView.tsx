"use client";

import { useState } from "react";
import type { ClauseAnalysis, ContractAnalysis, RiskLevel } from "@/lib/types";

const RISK_LABEL: Record<RiskLevel, string> = {
  standard: "Standard",
  unusual: "Unusual",
  risky: "Risky",
};

function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
      style={{
        color: `var(--risk-${level})`,
        backgroundColor: `var(--risk-${level}-bg)`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: `var(--risk-${level})` }}
      />
      {RISK_LABEL[level]}
    </span>
  );
}

function ClauseCard({ clause }: { clause: ClauseAnalysis }) {
  const [open, setOpen] = useState(clause.riskLevel === "risky");

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-surface">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-surface-muted transition"
      >
        <span className="font-medium text-sm sm:text-base">{clause.title}</span>
        <div className="flex items-center gap-3 shrink-0">
          <RiskBadge level={clause.riskLevel} />
          <span className="text-foreground-muted text-sm">{open ? "−" : "+"}</span>
        </div>
      </button>
      {open && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-3 border-t border-border pt-3">
          <blockquote className="text-xs sm:text-sm text-foreground-muted italic border-l-2 border-border pl-3">
            &ldquo;{clause.originalExcerpt}&rdquo;
          </blockquote>
          <p className="text-sm">{clause.plainEnglish}</p>
          <p className="text-xs sm:text-sm" style={{ color: `var(--risk-${clause.riskLevel})` }}>
            {clause.riskReason}
          </p>
        </div>
      )}
    </div>
  );
}

export default function AnalysisView({ analysis }: { analysis: ContractAnalysis }) {
  const riskCounts = analysis.clauses.reduce(
    (acc, c) => {
      acc[c.riskLevel]++;
      return acc;
    },
    { standard: 0, unusual: 0, risky: 0 } as Record<RiskLevel, number>
  );

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <div className="text-xs font-medium text-accent uppercase tracking-wide">
              {analysis.contractType}
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight mt-0.5">
              {analysis.parties.join(" ↔ ")}
            </h1>
          </div>
          <RiskBadge level={analysis.overallRisk} />
        </div>

        <p className="text-sm sm:text-base text-foreground-muted leading-relaxed mb-5">
          {analysis.summary}
        </p>

        <div className="flex gap-4 text-xs text-foreground-muted mb-5">
          <span>{riskCounts.standard} standard</span>
          <span>{riskCounts.unusual} unusual</span>
          <span>{riskCounts.risky} risky</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-5">
          {analysis.keyTerms.map((term, i) => (
            <div key={i} className="flex justify-between gap-3 text-sm">
              <span className="text-foreground-muted">{term.label}</span>
              <span className="font-medium text-right">{term.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-foreground-muted uppercase tracking-wide px-1">
          Clause by clause
        </h2>
        {analysis.clauses.map((clause, i) => (
          <ClauseCard key={i} clause={clause} />
        ))}
      </div>
    </div>
  );
}
