"use client";

import { useState } from "react";
import { FaMagic } from "react-icons/fa";
import { errorMessage } from "../../../quizInfo";

// Asks the AI to suggest a grade for one answer, optionally with extra
// instructions or grading criteria. onSuggestAction puts the suggestion into
// the question's points and feedback boxes; it's only saved with the grades.
export default function SuggestWithAi({
  id,
  disabled,
  onSuggestAction: suggest,
}: {
  id: string;
  disabled: boolean;
  onSuggestAction: (instructions: string) => Promise<void>;
}) {
  const [showInstructions, setShowInstructions] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      await suggest(showInstructions ? instructions.trim() : "");
    } catch (e) {
      setError(errorMessage(e, "The AI couldn't suggest a grade. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wd-suggest-grade space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={disabled || busy}
          onClick={run}
          className="inline-flex items-center gap-1 rounded border border-sky-300 bg-sky-50 px-3 py-1 text-sm disabled:opacity-60"
        >
          <FaMagic /> {busy ? "Suggesting…" : "Suggest with AI"}
        </button>
        <button
          type="button"
          disabled={disabled || busy}
          aria-expanded={showInstructions}
          aria-controls={`ai-instructions-${id}`}
          onClick={() => setShowInstructions((s) => !s)}
          className="border-none bg-transparent p-0 text-sm text-red-700 disabled:opacity-60"
        >
          {showInstructions ? "No extra instructions" : "Add instructions"}
        </button>
      </div>
      {showInstructions && (
        <textarea
          id={`ai-instructions-${id}`}
          aria-label="Extra instructions for the AI"
          rows={2}
          maxLength={2000}
          value={instructions}
          disabled={disabled || busy}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="Extra instructions or grading criteria, e.g. be strict about the base case"
          className="w-full rounded border border-neutral-300 px-2 py-1"
        />
      )}
      {error && <p className="m-0 text-sm text-red-700">{error}</p>}
    </div>
  );
}
