"use client";

import { useRef, useState } from "react";

export default function ContractInput({
  onAnalyze,
  loading,
}: {
  onAnalyze: (form: FormData) => void;
  loading: boolean;
}) {
  const [mode, setMode] = useState<"paste" | "upload">("paste");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const form = new FormData();
    if (mode === "upload" && file) {
      form.append("file", file);
    } else if (mode === "paste" && text.trim()) {
      form.append("text", text.trim());
    } else {
      return;
    }
    onAnalyze(form);
  }

  const canSubmit = mode === "paste" ? text.trim().length > 0 : !!file;

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-2xl mx-auto bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-sm"
    >
      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => setMode("paste")}
          className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
            mode === "paste"
              ? "border-accent bg-accent-soft text-accent"
              : "border-border bg-background text-foreground-muted hover:border-foreground-muted"
          }`}
        >
          Paste text
        </button>
        <button
          type="button"
          onClick={() => setMode("upload")}
          className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
            mode === "upload"
              ? "border-accent bg-accent-soft text-accent"
              : "border-border bg-background text-foreground-muted hover:border-foreground-muted"
          }`}
        >
          Upload PDF
        </button>
      </div>

      {mode === "paste" ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste the full contract text here…"
          rows={12}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition resize-y font-mono"
        />
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 py-12 text-center cursor-pointer hover:border-accent transition"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <span className="text-sm font-medium">
            {file ? file.name : "Click to choose a PDF"}
          </span>
          <span className="text-xs text-foreground-muted">Contract or agreement, up to 32MB</span>
        </div>
      )}

      <p className="text-xs text-foreground-muted mt-4">
        This tool explains what a contract says in plain English — it is not legal advice.
      </p>

      <button
        type="submit"
        disabled={loading || !canSubmit}
        className="w-full mt-4 rounded-xl bg-accent text-accent-foreground font-medium py-3.5 text-base transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Analyzing contract…" : "Analyze contract"}
      </button>
    </form>
  );
}
