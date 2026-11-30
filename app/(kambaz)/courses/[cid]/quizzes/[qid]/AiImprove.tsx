"use client";

import { useState } from "react";
import { FaMagic } from "react-icons/fa";
import { errorMessage } from "../quizInfo";
import type { Question, QuestionProposal } from "../types";
import QuestionPreview from "./QuestionPreview";

const primary =
  "rounded border-none bg-red-700 px-3 py-1.5 text-sm text-white disabled:opacity-60";
const secondary =
  "rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm disabled:opacity-60";

// The question with a proposal's text and answers. Its id, type and points
// stay the question's own, even if they changed after the proposal came.
const withProposal = (question: Question, proposal: QuestionProposal) => ({
  ...question,
  ...proposal,
  _id: question._id,
  type: question.type,
  points: question.points,
});

// The question editor's AI panel: say what to change, see the proposed
// question, then use it or not. Using it only changes the editor's working
// copy, so nothing is saved until the quiz is.
export default function AiImprove({
  number,
  question,
  onImproveAction: improve,
  onUseAction: use,
}: {
  number: number;
  question: Question;
  onImproveAction: (
    question: Question,
    instructions: string,
  ) => Promise<QuestionProposal>;
  onUseAction: (question: Question) => void;
}) {
  const [open, setOpen] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [proposal, setProposal] = useState<QuestionProposal | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // A proposal for another type no longer fits once the type is changed.
  const shown =
    proposal && proposal.type === question.type
      ? withProposal(question, proposal)
      : null;

  const generate = async () => {
    setBusy(true);
    setError("");
    try {
      setProposal(await improve(question, instructions.trim()));
    } catch (e) {
      setError(
        errorMessage(e, "The AI couldn't help with this question. Try again."),
      );
    } finally {
      setBusy(false);
    }
  };
  const close = () => {
    setOpen(false);
    setProposal(null);
    setError("");
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="wd-ai-improve-open inline-flex items-center gap-1 border-none bg-transparent p-0 text-sm text-red-700"
      >
        <FaMagic /> Improve with AI
      </button>
    );
  }
  return (
    <div className="wd-ai-improve space-y-2 rounded border border-sky-300 bg-sky-50 p-3">
      <label
        htmlFor={`ai-request-${question._id}`}
        className="flex items-center gap-1 font-semibold"
      >
        <FaMagic /> Improve with AI
      </label>
      <textarea
        id={`ai-request-${question._id}`}
        rows={2}
        maxLength={2000}
        value={instructions}
        disabled={busy}
        onChange={(e) => setInstructions(e.target.value)}
        placeholder="What should change? For example: make the wrong choices more plausible. For a new question, say what it should be about."
        className="w-full rounded border border-neutral-300 px-2 py-1"
      />
      <p className="m-0 text-xs text-neutral-600">
        The AI rewrites this one question, keeping its type and points. Check
        what it proposes before using it.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={generate}
          className={primary}
        >
          {busy ? "Generating…" : "Generate"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={close}
          className={secondary}
        >
          Close
        </button>
      </div>
      {error && <p className="m-0 text-sm text-red-700">{error}</p>}
      {shown && (
        <div className="space-y-2 border-t border-sky-200 pt-2">
          <p className="m-0 text-sm font-semibold">Proposed question</p>
          <QuestionPreview number={number} question={shown} />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                use(shown);
                setProposal(null);
              }}
              className={primary}
            >
              Use it
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={generate}
              className={secondary}
            >
              Try again
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setProposal(null)}
              className={secondary}
            >
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
