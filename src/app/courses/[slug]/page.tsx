import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  PlayCircle,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import { getCourseBySlug } from "@/lib/courses";
import { getCurrentUser } from "@/lib/learner";
import { EnrollStartButton } from "@/components/EnrollStartButton";
import { ProgressBar } from "@/components/ProgressBar";

async function CourseDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const course = await getCourseBySlug(slug, user?.id ?? null);

  if (!course) {
    notFound();
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const firstIncompleteLesson = allLessons.find((l) => !l.progress.completed);
  const targetLessonId =
    course.lastLessonId ?? firstIncompleteLesson?.id ?? course.firstLessonId;

  return (
    <div className="pb-16">
      {/* Dark Hero Header */}
      <div className="bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Catalog
          </Link>

          <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
            <div className="lg:col-span-2 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {course.featured ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950">
                    <Award className="h-3.5 w-3.5" />
                    Featured
                  </span>
                ) : null}
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold text-white"
                  style={{ backgroundColor: course.accentColor }}
                >
                  {course.category}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
                  {course.level}
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {course.title}
              </h1>
              <p className="text-lg text-slate-300 leading-relaxed">
                {course.subtitle}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {course.rating.toFixed(1)} rating
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-indigo-400" />
                  {course.studentsCount.toLocaleString()} learners
                </span>
                <span className="inline-flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-indigo-400" />
                  <span>
                    <strong className="text-white">{course.instructor}</strong>{" "}
                    <span className="text-slate-400">
                      ({course.instructorRole})
                    </span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-indigo-400" />
                  {course.totalLessons} lessons
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-indigo-400" />
                  {course.totalMinutes} min total
                </span>
              </div>
            </div>

            {/* Enrollment & Progress Card */}
            <div className="rounded-2xl border border-white/10 bg-white p-6 text-slate-900 shadow-xl space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  {course.enrolled ? "Enrolled Course" : "Free Full Access"}
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {course.enrolled
                    ? `${course.progressPercent}% Complete`
                    : "Free Enrollment"}
                </p>
              </div>

              {course.enrolled ? (
                <div className="space-y-2">
                  <ProgressBar
                    percent={course.progressPercent}
                    accentColor={course.accentColor}
                    size="md"
                  />
                  <p className="text-xs text-slate-500">
                    {course.completedLessons} of {course.totalLessons} lessons
                    finished
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  Includes {course.modules.length} structured modules, video &amp;
                  reading lessons, personal notes, and a completion certificate.
                </p>
              )}

              <EnrollStartButton
                courseId={course.id}
                courseSlug={course.slug}
                enrolled={course.enrolled}
                isSignedIn={Boolean(user)}
                targetLessonId={targetLessonId}
                progressPercent={course.progressPercent}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Course Outcomes & Curriculum */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* What You Will Learn */}
          {course.outcomes.length > 0 ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                What you&apos;ll learn
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Curriculum */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Course Curriculum
              </h2>
              <span className="text-sm text-slate-500">
                {course.modules.length} modules &bull; {course.totalLessons}{" "}
                lessons
              </span>
            </div>

            <div className="space-y-4">
              {course.modules.map((mod) => (
                <div
                  key={mod.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Module {mod.order}
                      </p>
                      <h3 className="text-base font-bold text-slate-900">
                        {mod.title}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {mod.lessons.filter((l) => l.progress.completed).length}/
                      {mod.lessons.length} done
                    </span>
                  </div>

                  <ul className="divide-y divide-slate-100">
                    {mod.lessons.map((lesson) => {
                      const lessonHref = user
                        ? `/courses/${course.slug}/learn/${lesson.id}`
                        : `/login?next=${encodeURIComponent(
                            `/courses/${course.slug}/learn/${lesson.id}`
                          )}`;
                      return (
                        <li key={lesson.id}>
                          <Link
                            href={lessonHref}
                            className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {lesson.progress.completed ? (
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                              ) : lesson.type === "VIDEO" ? (
                                <PlayCircle className="h-5 w-5 shrink-0 text-indigo-600" />
                              ) : (
                                <FileText className="h-5 w-5 shrink-0 text-amber-600" />
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-900">
                                  {lesson.title}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                  {lesson.summary}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                                {lesson.type === "VIDEO" ? "Video" : "Article"}
                              </span>
                              <span>{lesson.durationMin}m</span>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              About the Instructor
            </h3>
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: course.accentColor }}
              >
                {course.instructor
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <div>
                <p className="font-bold text-slate-900">{course.instructor}</p>
                <p className="text-xs text-slate-500">{course.instructorRole}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Practical lessons crafted around real-world production
              architectures, clean TypeScript patterns, and verifiable
              step-by-step exercises.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CourseDetailPage({
  params,
}: PageProps<"/courses/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-pulse space-y-6">
          <div className="h-64 rounded-3xl bg-slate-200" />
          <div className="h-80 rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <CourseDetailContent params={params} />
    </Suspense>
  );
}
