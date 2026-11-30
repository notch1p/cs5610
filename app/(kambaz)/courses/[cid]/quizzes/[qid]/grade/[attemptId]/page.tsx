"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../../client";
import {
  errorMessage,
  formatDateTime,
  personName,
  QUESTION_TYPES,
} from "../../../quizInfo";
import type { Grade, GradingAttempt, GradingRow } from "../../../types";
import { AnswerDetails } from "../../AttemptReview";
import { GradingNotes } from "../../QuestionPreview";
import SuggestWithAi from "./SuggestWithAi";

// The instructor's inputs for each question: points as typed, feedback, and
// whether they came from an AI suggestion (saved as aiAssisted, which
// students see).
type Draft = Record<string, { points: string; feedback: string; ai: boolean }>;
const draftFrom = (attempt: GradingAttempt): Draft =>
  Object.fromEntries(
    attempt.questions.map((q) => {
      const a = attempt.answers.find((x) => x.question === q._id);
      return [
        q._id,
        {
          points: a?.points === undefined ? "" : String(a.points),
          feedback: a?.feedback ?? "",
          ai: !!a?.aiAssisted,
        },
      ];
    }),
  );

const primary =
  "rounded border-none bg-red-700 px-3 py-1.5 text-sm text-white disabled:opacity-60";
const secondary =
  "rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm disabled:opacity-60";

// Faculty grading one attempt: points and feedback for each question.
export default function GradeAttempt() {
  const { cid, qid, attemptId } = useParams();
  const router = useRouter();
  const quizId = qid as string;
  const gradingHref = `/courses/${cid}/quizzes/${quizId}?tab=grading`;
  const [attempt, setAttempt] = useState<GradingAttempt | null>(null);
  const [rows, setRows] = useState<GradingRow[]>([]);
  const [draft, setDraft] = useState<Draft>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [aiEnabled, setAiEnabled] = useState(false);
  // The attempt on screen, for telling whether a slow AI suggestion still
  // belongs to it.
  const shownAttempt = useRef("");
  useEffect(() => {
    client
      .findAiStatus()
      .then((status) => setAiEnabled(status.enabled))
      .catch(() => setAiEnabled(false));
  }, []);
  useEffect(() => {
    Promise.all([
      client.findAttemptForGrading(quizId, attemptId as string),
      client.findGradingRows(quizId),
    ])
      .then(([loaded, list]) => {
        shownAttempt.current = loaded._id;
        setAttempt(loaded);
        setDraft(draftFrom(loaded));
        setRows(list);
      })
      .catch((e) => setError(errorMessage(e, "Couldn't load the attempt.")));
  }, [quizId, attemptId]);

  if (error) return <p className="text-red-700">{error}</p>;
  if (!attempt) return null;

  const ungraded = attempt.quizType === "UNGRADED_SURVEY";
  const graded = new Map(attempt.answers.map((a) => [a.question, a]));
  const dirty = JSON.stringify(draft) !== JSON.stringify(draftFrom(attempt));
  // The list holds each student's latest attempt, the only one that's graded.
  const withAttempts = rows.filter((row) => row.attempt);
  const index = withAttempts.findIndex(
    (row) => row.attempt?._id === attempt._id,
  );
  const latest = index >= 0;
  const neighbor = (offset: number) =>
    withAttempts[index + offset]?.attempt?._id;
  const edit = (id: string, change: Partial<Draft[string]>) => {
    setDraft((d) => ({ ...d, [id]: { ...d[id], ...change } }));
    setMessage("");
  };
  // Fills a question's boxes with the AI's suggestion. Errors go to the
  // caller, which shows them by its button.
  const suggest = async (id: string, instructions: string) => {
    const suggestion = await client.suggestGrade(
      quizId,
      attempt._id,
      id,
      instructions,
    );
    // Another student's attempt may be open by now; it isn't theirs.
    if (shownAttempt.current !== attempt._id) return;
    edit(id, {
      ...(suggestion.points !== undefined && {
        points: String(suggestion.points),
      }),
      feedback: suggestion.feedback,
      ai: true,
    });
  };

  const save = async () => {
    const grades: Grade[] = [];
    for (const q of attempt.questions) {
      const { points, feedback, ai } = draft[q._id];
      // Saving an AI suggestion marks it; an existing mark stays as it is.
      const grade: Grade = {
        question: q._id,
        feedback,
        ...(ai && { aiAssisted: true }),
      };
      if (!ungraded) {
        // A blank box goes back to the automatic points.
        const value = points.trim() === "" ? null : Number(points);
        if (value !== null && !Number.isFinite(value)) {
          setMessage("Points must be numbers.");
          return false;
        }
        grade.points = value;
      }
      grades.push(grade);
    }
    setSaving(true);
    setMessage("");
    try {
      const updated = await client.saveGrades(quizId, attempt._id, grades);
      setAttempt(updated);
      setDraft(draftFrom(updated));
      setMessage("Saved.");
      return true;
    } catch (e) {
      setMessage(errorMessage(e, "Couldn't save the grades."));
      return false;
    } finally {
      setSaving(false);
    }
  };
  // Saves any unsaved changes first, then opens another student's attempt.
  const go = async (id?: string) => {
    if (!id || (dirty && !(await save()))) return;
    router.push(`/courses/${cid}/quizzes/${quizId}/grade/${id}`);
  };

  return (
    <div id="wd-grade-attempt" className="space-y-4">
      <Link href={gradingHref} className="text-sm text-red-700">
        ← Back to grading
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="m-0 text-xl font-semibold">
            {personName(attempt.user)} · Attempt {attempt.attemptNumber}
          </h3>
          <div className="text-sm text-neutral-600">
            Submitted {formatDateTime(attempt.submittedAt)}
            {attempt.dropped
              ? " · The quiz has changed since this attempt."
              : ""}
          </div>
        </div>
        <div className="text-right">
          <div id="wd-grade-score" className="text-lg font-semibold">
            {ungraded
              ? "Ungraded survey"
              : `Score: ${attempt.score} / ${attempt.maxScore}`}
          </div>
          {attempt.needsGrading && (
            <div className="text-sm font-semibold text-red-700">
              Needs grading
            </div>
          )}
        </div>
      </div>
      {!latest && (
        <p className="m-0 text-amber-700">
          This isn&apos;t the student&apos;s latest attempt, so it can&apos;t be
          graded.
        </p>
      )}
      <ol className="m-0 list-none space-y-4 p-0">
        {attempt.questions.map((q, i) => {
          const answer = graded.get(q._id);
          const { points, feedback, ai } = draft[q._id];
          const answered = answer?.answer != null && answer.answer !== "";
          // As saved: answered, but no points yet (an open-ended answer).
          const waiting = !ungraded && answered && answer?.points === undefined;
          // A suggestion in the boxes that hasn't been saved yet.
          const unsavedSuggestion = ai && !answer?.aiAssisted;
          return (
            <li
              key={q._id}
              className="wd-grade-question rounded border border-neutral-300"
            >
              <div className="flex flex-wrap justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-3 py-2 text-sm">
                <span className="font-semibold">
                  Question {i + 1}
                  {q.title ? `: ${q.title}` : ""}
                </span>
                <span className="flex flex-wrap items-center gap-3 text-neutral-600">
                  {QUESTION_TYPES[q.type]} · {q.points} pts
                  {waiting && (
                    <span className="font-semibold text-red-700">
                      Needs grading
                    </span>
                  )}
                  {answer?.aiAssisted && (
                    <span className="text-xs">AI-assisted</span>
                  )}
                </span>
              </div>
              <div className="space-y-3 px-3 py-2">
                <AnswerDetails
                  question={q}
                  graded={answer}
                  whose="the student's"
                />
                {q.type === "OPEN_ENDED" && (
                  <GradingNotes notes={q.gradingNotes} />
                )}
                <p className="m-0 text-sm text-neutral-600">
                  {answer?.autoPoints !== undefined
                    ? `Automatic grade: ${answer.autoPoints} / ${q.points}${
                        answer.correct === true
                          ? " (correct)"
                          : answer.correct === false
                            ? " (incorrect)"
                            : ""
                      }`
                    : ungraded
                      ? "Ungraded survey: feedback only."
                      : q.type === "OPEN_ENDED"
                        ? "Open-ended: no automatic grade, so enter the points."
                        : "No automatic grade."}
                </p>
                {aiEnabled && answered && (
                  <SuggestWithAi
                    id={q._id}
                    disabled={!latest || saving}
                    onSuggestAction={(instructions) =>
                      suggest(q._id, instructions)
                    }
                  />
                )}
                {unsavedSuggestion && (
                  <p className="m-0 flex flex-wrap items-center gap-3 rounded border border-sky-300 bg-sky-50 px-3 py-1.5 text-sm">
                    <span>
                      <span className="font-semibold">AI suggestion</span>{" "}
                      below. Check it and edit it as needed; saving marks this
                      question &quot;AI-assisted&quot; for the student.
                    </span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => edit(q._id, draftFrom(attempt)[q._id])}
                      className="border-none bg-transparent p-0 text-red-700"
                    >
                      Discard suggestion
                    </button>
                  </p>
                )}
                <fieldset
                  disabled={!latest || saving}
                  className="m-0 grid min-w-0 gap-2 border-none p-0 sm:grid-cols-[auto_1fr] sm:items-start"
                >
                  {!ungraded && (
                    <>
                      <label
                        htmlFor={`points-${q._id}`}
                        className="font-semibold"
                      >
                        Points
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          id={`points-${q._id}`}
                          type="number"
                          min={0}
                          max={q.points}
                          step="any"
                          value={points}
                          onChange={(e) =>
                            edit(q._id, { points: e.target.value })
                          }
                          className="w-24 rounded border border-neutral-300 px-2 py-1"
                        />
                        <span className="text-neutral-600">/ {q.points}</span>
                        {answer?.autoPoints !== undefined &&
                          points !== String(answer.autoPoints) && (
                            <button
                              type="button"
                              onClick={() =>
                                edit(q._id, {
                                  points: String(answer.autoPoints),
                                })
                              }
                              className="border-none bg-transparent p-0 text-sm text-red-700"
                            >
                              Reset to automatic
                            </button>
                          )}
                      </div>
                    </>
                  )}
                  <label
                    htmlFor={`feedback-${q._id}`}
                    className="font-semibold"
                  >
                    Feedback
                  </label>
                  <textarea
                    id={`feedback-${q._id}`}
                    rows={3}
                    value={feedback}
                    placeholder="Shown to the student"
                    onChange={(e) => edit(q._id, { feedback: e.target.value })}
                    className="w-full rounded border border-neutral-300 px-2 py-1"
                  />
                </fieldset>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-300 pt-3">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!neighbor(-1) || saving}
            onClick={() => go(neighbor(-1))}
            className={secondary}
          >
            Previous student
          </button>
          <button
            type="button"
            disabled={!neighbor(1) || saving}
            onClick={() => go(neighbor(1))}
            className={secondary}
          >
            Next student
          </button>
        </div>
        <div className="flex items-center gap-3">
          {message ? (
            <span className="text-sm">{message}</span>
          ) : (
            dirty && (
              <span className="text-sm text-neutral-600">Unsaved changes</span>
            )
          )}
          <button
            type="button"
            id="wd-save-grades"
            disabled={!dirty || saving || !latest}
            onClick={save}
            className={primary}
          >
            Save grades
          </button>
        </div>
      </div>
    </div>
  );
}
