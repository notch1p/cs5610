import axios from "axios";
import type {
  AiStatus,
  AttemptInProgress,
  AttemptResult,
  AttemptStatus,
  Grade,
  GradeSuggestion,
  GradingAttempt,
  GradingRow,
  Question,
  QuestionProposal,
  Quiz,
  SavedAnswer,
  StudentQuiz,
} from "./types";

const api = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;
const AI_API = `${HTTP_SERVER}/api/ai`;

// Faculty get Quiz objects; students get StudentQuiz objects.
export const findQuizzesForCourse = async (
  courseId: string,
): Promise<(Quiz | StudentQuiz)[]> =>
  (await api.get(`${COURSES_API}/${courseId}/quizzes`)).data;
export const createQuiz = async (courseId: string): Promise<Quiz> =>
  (await api.post(`${COURSES_API}/${courseId}/quizzes`, {})).data;
export const findQuiz = async <T extends Quiz | StudentQuiz>(
  quizId: string,
): Promise<T> => (await api.get(`${QUIZZES_API}/${quizId}`)).data;
export const updateQuiz = async (
  quiz: Partial<Quiz> & { _id: string },
): Promise<Quiz> => (await api.put(`${QUIZZES_API}/${quiz._id}`, quiz)).data;
export const deleteQuiz = async (quizId: string) =>
  (await api.delete(`${QUIZZES_API}/${quizId}`)).data;
export const findAttemptStatus = async (
  quizId: string,
): Promise<AttemptStatus> =>
  (await api.get(`${QUIZZES_API}/${quizId}/attempts/status`)).data;

// Starts an attempt, or resumes the one in progress.
export const startAttempt = async (
  quizId: string,
  accessCode: string,
): Promise<AttemptInProgress> =>
  (await api.post(`${QUIZZES_API}/${quizId}/attempts`, { accessCode })).data;
// The attempt in progress, or null when there's none.
export const findCurrentAttempt = async (
  quizId: string,
): Promise<AttemptInProgress | null> => {
  try {
    return (await api.get(`${QUIZZES_API}/${quizId}/attempts/current`)).data;
  } catch (e) {
    if (axios.isAxiosError(e) && e.response?.status === 404) return null;
    throw e;
  }
};
// Resolves to every answer the server now has for the attempt.
export const saveAnswers = async (
  quizId: string,
  attemptId: string,
  answers: SavedAnswer[],
): Promise<SavedAnswer[]> =>
  (
    await api.put(`${QUIZZES_API}/${quizId}/attempts/${attemptId}/answers`, {
      answers,
    })
  ).data.answers;
export const submitAttempt = async (
  quizId: string,
  attemptId: string,
  answers: SavedAnswer[],
): Promise<AttemptResult> =>
  (
    await api.post(`${QUIZZES_API}/${quizId}/attempts/${attemptId}/submit`, {
      answers,
    })
  ).data;
// Faculty preview: grades the answers like a real attempt, but saves nothing.
export const previewQuiz = async (
  quizId: string,
  answers: SavedAnswer[],
): Promise<AttemptResult> =>
  (await api.post(`${QUIZZES_API}/${quizId}/preview`, { answers })).data;
// Faculty grading.
export const findGradingRows = async (quizId: string): Promise<GradingRow[]> =>
  (await api.get(`${QUIZZES_API}/${quizId}/grading`)).data;
export const findAttemptForGrading = async (
  quizId: string,
  attemptId: string,
): Promise<GradingAttempt> =>
  (await api.get(`${QUIZZES_API}/${quizId}/attempts/${attemptId}`)).data;
export const saveGrades = async (
  quizId: string,
  attemptId: string,
  grades: Grade[],
): Promise<GradingAttempt> =>
  (
    await api.put(`${QUIZZES_API}/${quizId}/attempts/${attemptId}/grades`, {
      grades,
    })
  ).data;
// The last submitted attempt, or null when there's none.
export const findLastAttempt = async (
  quizId: string,
): Promise<AttemptResult | null> =>
  (await api.get(`${QUIZZES_API}/${quizId}/attempts/last`)).data;

// AI help for faculty. The calls take a few seconds, and save nothing.
export const findAiStatus = async (): Promise<AiStatus> =>
  (await api.get(`${AI_API}/status`)).data;
// A proposed version of the editor's working copy of a question.
export const improveQuestion = async (
  quizId: string,
  question: Question,
  instructions: string,
): Promise<QuestionProposal> =>
  (
    await api.post(`${QUIZZES_API}/${quizId}/ai/improve`, {
      question,
      instructions,
    })
  ).data.question;
// Suggested points and feedback for one question of a submitted attempt.
export const suggestGrade = async (
  quizId: string,
  attemptId: string,
  questionId: string,
  instructions: string,
): Promise<GradeSuggestion> =>
  (
    await api.post(`${QUIZZES_API}/${quizId}/attempts/${attemptId}/ai/grade`, {
      question: questionId,
      instructions,
    })
  ).data;
