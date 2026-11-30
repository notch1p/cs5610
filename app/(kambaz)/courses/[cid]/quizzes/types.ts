// Shapes of the quiz API's responses. See kambaz-server/docs/quizzes.md.

export type QuestionType =
  "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK" | "OPEN_ENDED";
export type QuizType =
  "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
export type AssignmentGroup = "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
export type ShowCorrectAnswers =
  "NEVER" | "IMMEDIATELY" | "AFTER_LAST_ATTEMPT" | "AFTER_DUE_DATE";
export type Availability = "NOT_YET" | "AVAILABLE" | "CLOSED";

export type Choice = { _id: string; text: string; correct?: boolean };
export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML
  choices: Choice[];
  correctAnswer?: boolean;
  possibleAnswers: string[];
  caseSensitive: boolean;
  // OPEN_ENDED: plain text for instructors (and the AI), never for students.
  gradingNotes?: string;
};

// Fields faculty and students both get.
type QuizBase = {
  _id: string;
  course: string;
  title: string;
  description?: string; // HTML
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  points: number;
  shuffleAnswers: boolean;
  timeLimit: number | null; // minutes; null = no limit
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: ShowCorrectAnswers;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  // ISO date-times; unset or null means no restriction.
  dueDate?: string | null;
  availableDate?: string | null;
  untilDate?: string | null;
  published: boolean;
  version: number;
};
// What faculty get: everything, answers included.
export type Quiz = QuizBase & { accessCode: string; questions: Question[] };
// What students get outside an attempt.
export type StudentQuiz = QuizBase & {
  hasAccessCode: boolean;
  questionCount: number;
};

// A choice's _id, true/false, the text typed into a blank, or an open-ended
// answer's HTML.
export type Answer = string | boolean;
export type SavedAnswer = { question: string; answer?: Answer | null };

// A question while it's being answered: nothing that gives the answer away.
export type TakingQuestion = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML
  choices?: { _id: string; text: string }[];
};
export type AttemptInProgress = {
  _id: string;
  attemptNumber: number;
  startedAt: string;
  deadline: string | null;
  answers: SavedAnswer[];
  questions: TakingQuestion[];
};

// A question in a review. The right answers are there only when they may be
// shown.
export type ReviewQuestion = Omit<TakingQuestion, "choices"> & {
  choices?: Choice[];
  correctAnswer?: boolean;
  possibleAnswers?: string[];
};
export type GradedAnswer = SavedAnswer & {
  correct?: boolean; // the automatic verdict
  autoPoints?: number; // what automatic grading gave
  points?: number; // the points that count; none while awaiting grading
  feedback?: string; // plain text from the instructor
  aiAssisted?: boolean;
  gradedBy?: string; // faculty only
  gradedAt?: string; // faculty only
};
// A graded attempt: one just submitted, the last one, or a faculty preview.
// An attempt that can't be reviewed (see `reviewable`) has only its score.
export type AttemptResult = {
  _id?: string;
  attemptNumber?: number;
  submittedAt?: string;
  dropped?: boolean; // the quiz's questions changed since it started
  reviewable?: boolean;
  needsGrading?: boolean;
  score?: number; // none for ungraded surveys
  maxScore?: number;
  correctAnswersShown?: boolean;
  answers?: GradedAnswer[];
  questions?: ReviewQuestion[];
};

export type AttemptSummary = {
  _id: string;
  attemptNumber: number;
  score?: number; // none for ungraded surveys
  maxScore?: number;
  submittedAt: string;
  needsGrading: boolean;
  dropped: boolean; // the quiz's questions changed since it started
  reviewable: boolean;
};

// Faculty grading.
export type Person = {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
};
// A student in the course, with the attempt that counts: their latest
// submitted one.
export type GradingRow = {
  user: Person;
  attempt: AttemptSummary | null;
  inProgress: boolean;
};
// A submitted attempt in full: the questions it was taken with, answers
// included, and every grading field.
export type GradingAttempt = AttemptSummary & {
  startedAt: string;
  user: Person | null;
  quizType: QuizType;
  questions: Question[];
  answers: GradedAnswer[];
};
// AI help for faculty. Nothing the AI returns is saved until faculty save it.
export type AiStatus = { enabled: boolean };
// An improved question: the same _id, type and points, with new text and
// answers for its type.
export type QuestionProposal = Pick<
  Question,
  "_id" | "type" | "points" | "title" | "question"
> &
  Partial<Question>;
// Suggested points (none for ungraded surveys) and feedback for one answer.
export type GradeSuggestion = { points?: number; feedback: string };
// `points: null` goes back to the automatic points.
export type Grade = {
  question: string;
  points?: number | null;
  feedback?: string;
  aiAssisted?: boolean;
};
export type AttemptStatus = {
  availability: Availability;
  attemptsAllowed: number;
  attemptsUsed: number;
  canStart: boolean;
  inProgress: { _id: string; deadline: string | null } | null;
  lastAttempt: AttemptSummary | null;
};
