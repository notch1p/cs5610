"use client";

import type { ReactNode } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import SafeHtml from "../SafeHtml";
import { formatDateTime } from "../quizInfo";
import type { AttemptResult, GradedAnswer, ReviewQuestion } from "../types";

const isAnswered = (graded?: GradedAnswer) =>
  graded?.answer !== undefined &&
  graded?.answer !== null &&
  graded?.answer !== "";
// Points an instructor set by hand, rather than automatic grading's.
const isOverridden = (graded?: GradedAnswer) =>
  graded?.points !== undefined && graded.points !== graded.autoPoints;

// How a question went, for the label next to its points. Instructor-set points
// decide it by amount; otherwise it's the automatic verdict. Questions with no
// right answer, like a survey's, get none.
export function verdict(
  question: ReviewQuestion,
  graded: GradedAnswer | undefined,
  ungraded: boolean,
) {
  if (!graded || !isAnswered(graded)) return "No answer";
  if (ungraded) return null;
  if (graded.points === undefined) return "Awaiting grading";
  if (!isOverridden(graded)) {
    if (graded.correct === true) return "Correct";
    return graded.correct === false ? "Incorrect" : null;
  }
  if (graded.points >= question.points) return "Correct";
  return graded.points <= 0 ? "Incorrect" : "Partial credit";
}
const VERDICT_COLORS: Record<string, string> = {
  Correct: "text-green-700",
  Incorrect: "text-red-700",
  "Partial credit": "text-amber-700",
};

// A graded attempt: the score, then each question with the student's answer,
// how it went, and the instructor's feedback. The right answers appear when the
// server includes them, which depends on Show Correct Answers.
export default function AttemptReview({ result }: { result: AttemptResult }) {
  const graded = new Map((result.answers ?? []).map((a) => [a.question, a]));
  // Ungraded surveys have no score at all.
  const ungraded = result.score === undefined;
  const pending = (result.answers ?? []).filter(
    (a) => isAnswered(a) && a.points === undefined,
  ).length;
  return (
    <div id="wd-attempt-review" className="space-y-4">
      <div className="rounded border border-neutral-300 bg-neutral-50 p-3">
        <div id="wd-attempt-score" className="text-lg font-semibold">
          {ungraded
            ? "Submitted"
            : `${pending ? "Score so far" : "Score"}: ${result.score} / ${result.maxScore}`}
        </div>
        {!ungraded && pending > 0 && (
          <div className="text-sm text-neutral-600">
            {pending} {pending === 1 ? "question is" : "questions are"} still
            being graded.
          </div>
        )}
        {result.submittedAt && (
          <div className="text-sm text-neutral-600">
            {result.attemptNumber ? `Attempt ${result.attemptNumber} · ` : ""}
            Submitted {formatDateTime(result.submittedAt)}
          </div>
        )}
        {result.dropped && (
          <div className="mt-1 text-sm text-neutral-600">
            {result.questions
              ? "This quiz has changed since this attempt."
              : "Quiz edited: attempts dropped."}
          </div>
        )}
        {result.correctAnswersShown === false && (
          <div className="mt-1 text-sm text-neutral-600">
            The correct answers aren&apos;t shown for this quiz yet.
          </div>
        )}
      </div>
      {result.questions && (
        <ol className="m-0 list-none space-y-3 p-0">
          {result.questions.map((question, i) => (
            <li key={question._id}>
              <ReviewCard
                number={i + 1}
                question={question}
                graded={graded.get(question._id)}
                ungraded={ungraded}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function ReviewCard({
  number,
  question: q,
  graded,
  ungraded,
}: {
  number: number;
  question: ReviewQuestion;
  graded?: GradedAnswer;
  ungraded: boolean;
}) {
  const label = verdict(q, graded, ungraded);
  return (
    <div className="wd-review-question rounded border border-neutral-300">
      <div className="flex flex-wrap justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-3 py-2 text-sm">
        <span className="font-semibold">
          Question {number}
          {q.title ? `: ${q.title}` : ""}
        </span>
        <span className="flex flex-wrap items-center gap-3 text-neutral-600">
          {graded?.points !== undefined
            ? `${graded.points} / ${q.points} pts`
            : `${q.points} pts`}
          {label && (
            <span className={VERDICT_COLORS[label] ?? ""}>{label}</span>
          )}
          {isOverridden(graded) && (
            <span className="text-xs">Graded by your instructor</span>
          )}
          {graded?.aiAssisted && <span className="text-xs">AI-assisted</span>}
        </span>
      </div>
      <div className="space-y-2 px-3 py-2">
        <AnswerDetails question={q} graded={graded} />
        {graded?.feedback && (
          <div className="wd-feedback rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
            <div className="font-semibold">Feedback</div>
            <p className="m-0 whitespace-pre-wrap">{graded.feedback}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const right = (
  <FaCheck className="text-green-600" aria-label="Correct answer" />
);
const wrong = <FaTimes className="text-red-600" aria-label="Wrong answer" />;

// A question with the student's answer, and right/wrong marks where they're
// known. Faculty views pass questions with their answers, so those always
// show the right ones.
export function AnswerDetails({
  question: q,
  graded,
  whose = "your",
}: {
  question: ReviewQuestion;
  graded?: GradedAnswer;
  whose?: "your" | "the student's";
}) {
  const answer = graded?.answer ?? undefined;
  const answerLabel = whose === "your" ? "Your answer" : "The student's answer";
  const option = (
    key: string,
    text: string,
    picked: boolean,
    isRight?: boolean,
  ) => {
    let mark: ReactNode = null;
    if (isRight) mark = right;
    else if (picked && graded?.correct === true) mark = right;
    else if (picked && graded?.correct === false) mark = wrong;
    return (
      <li
        key={key}
        className={`flex items-start gap-2 ${picked ? "font-semibold" : ""}`}
      >
        <span className="mt-1 inline-block w-4 shrink-0">{mark}</span>
        <span className="whitespace-pre-wrap">{text}</span>
        {picked && (
          <span className="text-sm font-normal text-neutral-500">
            ({whose} answer)
          </span>
        )}
      </li>
    );
  };
  return (
    <>
      <SafeHtml html={q.question} />
      {q.type === "MULTIPLE_CHOICE" && (
        <ul className="m-0 list-none space-y-1 p-0">
          {(q.choices ?? []).map((c) =>
            option(c._id, c.text, answer === c._id, c.correct),
          )}
        </ul>
      )}
      {q.type === "TRUE_FALSE" && (
        <ul className="m-0 list-none space-y-1 p-0">
          {[true, false].map((value) =>
            option(
              String(value),
              value ? "True" : "False",
              answer === value,
              q.correctAnswer === undefined
                ? undefined
                : q.correctAnswer === value,
            ),
          )}
        </ul>
      )}
      {q.type === "FILL_IN_BLANK" && (
        <>
          <p className="m-0">
            {answerLabel}:{" "}
            <span className="font-semibold">
              {isAnswered(graded) ? String(answer) : "—"}
            </span>
          </p>
          {q.possibleAnswers && (
            <p className="m-0 text-sm text-green-700">
              Correct answers: {q.possibleAnswers.join(", ")}
            </p>
          )}
        </>
      )}
      {q.type === "OPEN_ENDED" && (
        <div>
          <div className="mb-1 text-sm text-neutral-600">{answerLabel}:</div>
          {isAnswered(graded) ? (
            <SafeHtml
              html={String(answer)}
              className="wd-open-answer rounded border border-neutral-300 bg-neutral-50 px-3 py-2"
            />
          ) : (
            <p className="m-0 font-semibold">—</p>
          )}
        </div>
      )}
    </>
  );
}
