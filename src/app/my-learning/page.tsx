import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";
import { getCatalogCourses } from "@/lib/courses";
import { getCurrentUser } from "@/lib/learner";
import { CourseThumbnail } from "@/components/CourseThumbnail";
import { ProgressBar } from "@/components/ProgressBar";

async function MyLearningContent() {
  const user = await getCurrentUser();
  if (!user) {
    return redirect("/login?next=/my-learning");
  }

  const courses = await getCatalogCourses(user.id);
  const enrolledCourses = courses.filter((c) => c.enrolled);
  const completedCourses = enrolledCourses.filter(
    (c) => c.progressPercent === 100
  );
  const totalCompletedLessons = courses.reduce(
    (sum, c) => sum + c.completedLessons,
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Student Dashboard
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your enrolled courses, lesson completion, and resume where you
            left off.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Explore Catalog
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {enrolledCourses.length}
            </p>
            <p className="text-xs font-medium text-slate-500">
              Enrolled Courses
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {totalCompletedLessons}
            </p>
            <p className="text-xs font-medium text-slate-500">
              Lessons Completed
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Award className="h-5 w-5" />
          </span>
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {completedCourses.length}
            </p>
            <p className="text-xs font-medium text-slate-500">
              Certificates Earned
            </p>
          </div>
        </div>
      </div>

      {enrolledCourses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-4">
          <p className="text-lg font-semibold text-slate-900">
            You haven&apos;t enrolled in any courses yet
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Browse the course catalog and click &ldquo;Enroll Free &amp; Start
            Learning&rdquo; to begin tracking your progress.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse Courses
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enrolledCourses.map((course) => {
            const targetLesson = course.lastLessonId ?? course.firstLessonId;
            const learnHref = targetLesson
              ? `/courses/${course.slug}/learn/${targetLesson}`
              : `/courses/${course.slug}/learn`;

            return (
              <article
                key={course.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <Link href={`/courses/${course.slug}`}>
                  <CourseThumbnail
                    category={course.category}
                    level={course.level}
                    accentColor={course.accentColor}
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-1.5">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="text-lg font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                    >
                      {course.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {course.instructor} &bull; {course.totalMinutes} min
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-600">
                          {course.completedLessons} of {course.totalLessons}{" "}
                          lessons
                        </span>
                        <span className="font-bold text-slate-900">
                          {course.progressPercent}%
                        </span>
                      </div>
                      <ProgressBar
                        percent={course.progressPercent}
                        accentColor={course.accentColor}
                        size="md"
                      />
                    </div>

                    <Link
                      href={learnHref}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
                    >
                      <PlayCircle className="h-4 w-4" />
                      {course.progressPercent === 100
                        ? "View Certificate & Review"
                        : "Continue Learning"}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MyLearningPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-pulse space-y-6">
          <div className="h-24 rounded-2xl bg-slate-200" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-slate-200" />
            ))}
          </div>
        </div>
      }
    >
      <MyLearningContent />
    </Suspense>
  );
}
