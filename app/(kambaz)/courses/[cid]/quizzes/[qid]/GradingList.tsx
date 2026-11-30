"use client";

import Link from "next/link";
import { formatDateTime, personName } from "../quizInfo";
import type { GradingRow } from "../types";

// The Grading tab: one row per student in the course, with the attempt that
// counts. Rows needing grading come first.
export default function GradingList({
  cid,
  qid,
  rows,
  error,
}: {
  cid: string;
  qid: string;
  rows: GradingRow[] | null;
  error: string;
}) {
  if (error) return <p className="text-red-700">{error}</p>;
  if (!rows) return null;
  if (rows.length === 0) {
    return <p className="text-neutral-600">No students are enrolled yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table
        id="wd-quiz-grading"
        className="w-full border-collapse text-left text-sm"
      >
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Student</th>
            <th className="p-2">Attempt</th>
            <th className="p-2">Submitted</th>
            <th className="p-2">Score</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ user, attempt, inProgress }) => (
            <tr key={user._id} className="border-b border-neutral-200">
              <td className="p-2">
                {attempt ? (
                  <Link
                    href={`/courses/${cid}/quizzes/${qid}/grade/${attempt._id}`}
                    className="wd-grade-link text-red-700"
                  >
                    {personName(user)}
                  </Link>
                ) : (
                  personName(user)
                )}
              </td>
              <td className="p-2">{attempt ? attempt.attemptNumber : "—"}</td>
              <td className="p-2">
                {attempt ? formatDateTime(attempt.submittedAt) : "—"}
              </td>
              <td className="p-2">
                {attempt?.score !== undefined
                  ? `${attempt.score} / ${attempt.maxScore}`
                  : "—"}
              </td>
              <td className="p-2">
                {attempt?.needsGrading ? (
                  <span className="font-semibold text-red-700">
                    Needs grading
                  </span>
                ) : attempt ? (
                  "Graded"
                ) : inProgress ? (
                  "In progress"
                ) : (
                  <span className="text-neutral-500">No attempt</span>
                )}
                {attempt && inProgress && (
                  <span className="text-neutral-500">
                    {" "}
                    · taking another attempt
                  </span>
                )}
                {attempt?.dropped && (
                  <span className="text-neutral-500">
                    {" "}
                    · quiz changed since
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
