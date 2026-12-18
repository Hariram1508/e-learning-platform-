"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  Search,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import type { CourseSummaryDTO } from "@/lib/courses";
import { CourseThumbnail } from "@/components/CourseThumbnail";
import { ProgressBar } from "@/components/ProgressBar";

interface CourseCatalogClientProps {
  courses: CourseSummaryDTO[];
  learnerName: string | null;
}

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"] as const;

export function CourseCatalogClient({
  courses,
  learnerName,
}: CourseCatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState<string>("All");
  const [onlyInProgress, setOnlyInProgress] = useState(false);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(courses.map((c) => c.category)))],
    [courses]
  );

  const continueCourses = useMemo(
    () => courses.filter((c) => c.enrolled && c.progressPercent < 100),
    [courses]
  );

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (selectedCategory !== "All" && course.category !== selectedCategory) {
        return false;
      }
      if (selectedLevel !== "All" && course.level !== selectedLevel) {
        return false;
      }
      if (onlyInProgress && !course.enrolled) {
        return false;
      }
      if (query) {
        const text =
          `${course.title} ${course.subtitle} ${course.instructor} ${course.category}`.toLowerCase();
        if (!text.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [courses, searchQuery, selectedCategory, selectedLevel, onlyInProgress]);

  const totalLessonsCount = useMemo(
    () => courses.reduce((sum, c) => sum + c.totalLessons, 0),
    [courses]
  );
  const completedLessonsCount = useMemo(
    () => courses.reduce((sum, c) => sum + c.completedLessons, 0),
    [courses]
  );
  const totalStudentsCount = useMemo(
    () => courses.reduce((sum, c) => sum + c.studentsCount, 0),
    [courses]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Academy Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              {learnerName
                ? `Welcome back, ${learnerName}`
                : "LearnCraft Engineering Academy"}
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
              Master real-world engineering with structured video courses &amp; certificates.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              Learn full-stack TypeScript, databases, UI systems, AI engineering, and DevOps
              through interactive lessons, code guides, and persistent progress tracking.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {learnerName ? (
                <Link
                  href="/my-learning"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
                >
                  Go to My Learning
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
                  >
                    Join Free &amp; Start Learning
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:w-80 shrink-0">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="text-2xl font-bold">{courses.length}</p>
              <p className="text-xs text-slate-300 mt-0.5">Expert Courses</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="text-2xl font-bold">{totalLessonsCount}</p>
              <p className="text-xs text-slate-300 mt-0.5">Video &amp; Reading Lessons</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="text-2xl font-bold text-amber-300">4.8★</p>
              <p className="text-xs text-slate-300 mt-0.5">
                {totalStudentsCount.toLocaleString()} Enrollments
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="text-2xl font-bold text-emerald-400">
                {learnerName ? completedLessonsCount : "100%"}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {learnerName ? "Lessons Finished" : "Verified Certificates"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Learning Spotlight */}
      {continueCourses.length > 0 ? (
        <section aria-labelledby="continue-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="continue-heading" className="text-lg font-bold text-slate-900">
              Pick Up Where You Left Off
            </h2>
            <Link
              href="/my-learning"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all enrolled &rarr;
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {continueCourses.slice(0, 2).map((course) => {
              const targetLesson = course.lastLessonId ?? course.firstLessonId;
              const playerHref = targetLesson
                ? `/courses/${course.slug}/learn/${targetLesson}`
                : `/courses/${course.slug}/learn`;
              return (
                <div
                  key={course.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: course.accentColor }}
                      />
                      <span>{course.category}</span>
                      <span>&bull;</span>
                      <span>
                        {course.completedLessons} of {course.totalLessons} lessons
                      </span>
                    </div>
                    <h3 className="truncate text-base font-bold text-slate-900">
                      {course.title}
                    </h3>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <ProgressBar
                          percent={course.progressPercent}
                          accentColor={course.accentColor}
                          size="md"
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-700">
                        {course.progressPercent}%
                      </span>
                    </div>
                  </div>
                  <Link
                    href={playerHref}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Resume
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Filter Toolbar */}
      <section aria-label="Course filters" className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, skills, or instructors..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by difficulty level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === "All" ? "All Levels" : lvl}
                </option>
              ))}
            </select>

            {learnerName ? (
              <button
                type="button"
                onClick={() => setOnlyInProgress((prev) => !prev)}
                className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  onlyInProgress
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Enrolled Only
              </button>
            ) : null}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Course Grid */}
      <section aria-label="Course catalog">
        {filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              No courses match your filters
            </p>
            <p className="text-sm text-slate-500">
              Try clearing the search query or switching categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setSelectedLevel("All");
                setOnlyInProgress(false);
              }}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
              const instructorInitials = course.instructor
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2);

              return (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <Link href={`/courses/${course.slug}`} className="relative block">
                    <CourseThumbnail
                      category={course.category}
                      level={course.level}
                      accentColor={course.accentColor}
                    />
                    {course.featured ? (
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-slate-950 shadow-xs">
                        <Award className="h-3 w-3" />
                        Featured
                      </span>
                    ) : null}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          {course.rating.toFixed(1)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {course.studentsCount.toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" />
                          {course.totalLessons} lessons
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {course.totalMinutes}m
                        </span>
                      </div>

                      <Link href={`/courses/${course.slug}`} className="block">
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {course.title}
                        </h3>
                      </Link>

                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {course.subtitle}
                      </p>
                    </div>

                    <div className="space-y-4 pt-3 border-t border-slate-100">
                      {course.enrolled ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-medium">
                            <span className="flex items-center gap-1 text-slate-700">
                              {course.progressPercent === 100 ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                  Completed
                                </>
                              ) : (
                                `${course.completedLessons}/${course.totalLessons} lessons`
                              )}
                            </span>
                            <span className="font-semibold text-slate-900">
                              {course.progressPercent}%
                            </span>
                          </div>
                          <ProgressBar
                            percent={course.progressPercent}
                            accentColor={course.accentColor}
                          />
                        </div>
                      ) : null}

                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: course.accentColor }}
                          >
                            {instructorInitials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-900">
                              {course.instructor}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {course.instructorRole}
                            </p>
                          </div>
                        </div>

                        <Link
                          href={`/courses/${course.slug}`}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-600"
                        >
                          {course.enrolled
                            ? course.progressPercent === 100
                              ? "Review"
                              : "Continue"
                            : "View Course"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
