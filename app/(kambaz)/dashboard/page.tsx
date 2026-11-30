"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import CourseEditor from "./CourseEditor";
import { emptyCourse, type Course } from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";

export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  // What the editor popup shows; null while it's closed.
  const [editor, setEditor] = useState<{
    course: Course;
    isNew: boolean;
  } | null>(null);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const { currentUser } = useAccountContext();
  const isAdmin = currentUser?.role === "ADMIN";
  // For faculty, enrollments are the courses they're in charge of: they see
  // and edit only those, and don't enroll or unenroll themselves.
  const isFaculty = currentUser?.role === "FACULTY";
  useEffect(() => {
    client.fetchAllCourses().then(setCourses);
    if (currentUser) {
      client.findMyCourses().then((mine: Course[]) => {
        setEnrolledIds(mine.map((c) => c._id));
      });
    }
  }, [currentUser]);
  const addCourse = async (course: Course) => {
    const newCourse: Course = await client.createCourse(course);
    setCourses((cs) => [...cs, newCourse]);
    // createCourse also enrolls you on the server
    setEnrolledIds((ids) => [...ids, newCourse._id]);
  };
  const updateCourse = async (course: Course) => {
    const updated: Course = await client.updateCourse(course);
    setCourses((cs) => cs.map((c) => (c._id === updated._id ? updated : c)));
  };
  const deleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    setCourses((cs) => cs.filter((c) => c._id !== courseId));
  };
  const enroll = async (courseId: string) => {
    await client.enrollInCourse(courseId);
    setEnrolledIds((ids) => [...ids, courseId]);
  };
  const unenroll = async (courseId: string) => {
    await client.unenrollFromCourse(courseId);
    setEnrolledIds((ids) => ids.filter((id) => id !== courseId));
  };
  const showEnrolledOnly =
    currentUser !== null && (isFaculty || !showAllCourses);
  const visibleCourses = showEnrolledOnly
    ? courses.filter((c) => enrolledIds.includes(c._id))
    : courses;
  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      <h2
        id="wd-dashboard-published"
        className="flex items-center justify-between gap-2"
      >
        <span>
          {showEnrolledOnly
            ? `${currentUser.firstName}: Enrolled`
            : "Published"}{" "}
          Courses ({visibleCourses.length})
        </span>
        <span className="flex gap-2">
          {currentUser && !isFaculty && (
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-enrollments-toggle"
              onClick={() => setShowAllCourses(!showAllCourses)}
            >
              Enrollments
            </button>
          )}
          {(isAdmin || isFaculty) && (
            <button
              type="button"
              className="rounded bg-red-700 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={() => setEditor({ course: emptyCourse, isNew: true })}
            >
              Add
            </button>
          )}
        </span>
      </h2>
      {!currentUser && (
        <p
          id="wd-dashboard-guest-notice"
          className="rounded border border-blue-200 bg-blue-50 px-3 py-2 text-sm"
        >
          You&apos;re browsing as a guest, so these are all the published
          courses.{" "}
          <Link href="/account/signin" className="font-semibold text-blue-700">
            Sign in
          </Link>{" "}
          to see the courses you&apos;re enrolled in or, if you&apos;re faculty,
          to manage and edit your courses.
        </p>
      )}
      {editor && (
        <CourseEditor
          dialogTitle={editor.isNew ? "Add Course" : "Edit Course"}
          course={editor.course}
          saveCourseAction={editor.isNew ? addCourse : updateCourse}
          handleCloseAction={() => setEditor(null)}
        />
      )}
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => {
          const enrolled = enrolledIds.includes(c._id);
          const canEdit = isAdmin || (isFaculty && enrolled);
          return (
            <CourseCard
              key={c._id}
              {...c}
              onEditAction={
                canEdit
                  ? () => setEditor({ course: c, isNew: false })
                  : undefined
              }
              onDeleteAction={canEdit ? () => deleteCourse(c._id) : undefined}
              onEnrollAction={
                currentUser && !isFaculty && !enrolled
                  ? () => enroll(c._id)
                  : undefined
              }
              onUnenrollAction={
                enrolled && !isFaculty ? () => unenroll(c._id) : undefined
              }
            />
          );
        })}
      </div>
      <hr />
      <footer className="bg-red-50 px-3 py-2 text-sm">
        <p className="-mb-2 italic">
          This is the final Project of NEU CS 5610-02 (6PM Mon 26Fall):{" "}
          <span className="bold">Quizzes</span>, based on the existing Kambaz
          platform.
        </p>
        <ul className="-gap-1">
          <li>
            Author: <span className="font-bold">Zhenming Gao</span> (w/ AI)
          </li>
          <li>
            Client (on Vercel) Repo&nbsp;
            <Link
              href="https://github.com/notch1p/cs5610"
              className="font-mono font-semibold text-blue-700"
            >
              notch1p/cs5610
            </Link>
          </li>
          <li>
            Server (on Render; MongoDB on Atlas) Repo&nbsp;
            <Link
              href="https://github.com/notch1p/cs5610-server"
              className="font-mono font-semibold text-blue-700"
            >
              notch1p/cs5610-server
            </Link>
          </li>
          <li>
            For design notes see&nbsp;
            <Link
              className="font-mono font-semibold text-blue-700"
              href="https://github.com/notch1p/cs5610-server/tree/master/docs"
            >
              docs/*.md
            </Link>
            &nbsp;in the Server Repo above.
            <ol className="-gap-1">
              <span className="font-bold">TL;DR</span> apart from the base
              requirements (that I refined much), additionally we implemented:
              <li>
                <span className="font-bold">Manual Grading</span>: Instructors
                are allowed to override/regrade questions and provide
                per-question feedbacks that the test taker can see. All
                persistent in the database.
              </li>
              <li>
                <span className="font-bold">Open-ended Questions</span>: This
                type of question requires manual grading from (1). Textbox with{" "}
                <span className="font-mono">react-quill</span>.
              </li>
              <li>
                <span className="font-bold">
                  AI-Assisted Quiz Generation & Grading
                </span>
                : We hooked up DeepSeek (since I&apos;m broke) so that faculties
                (and admins) can use AI to refine questions as well as using it
                to automatically grade a student&apos;s answer. They may
                customize the instruction/prompt (e.g. providing grading
                criteria & additional info) before calling it.
              </li>
            </ol>
          </li>
          <li className="font-bold">
            Signin for the full experience (Premade ones from the account
            database in Chapter 3)
          </li>
          <ul className="-gap-1">
            <li className="font-mono">
              Student Example: iron_man (Password: stark123)
            </li>
            <li className="font-mono">
              Faculty & Admin Example: nick_fury (Password: fury123)
            </li>
          </ul>
        </ul>
      </footer>
    </div>
  );
}
