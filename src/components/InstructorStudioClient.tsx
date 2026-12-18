"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";

interface DraftLesson {
  title: string;
  type: "VIDEO" | "ARTICLE";
  durationMin: number;
  summary: string;
  content: string;
}

interface InstructorCourseItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: string;
  studentsCount: number;
  totalLessons: number;
}

interface InstructorStudioClientProps {
  instructorName: string;
  existingCourses: InstructorCourseItem[];
}

const CATEGORIES = [
  "Web Development",
  "Backend & APIs",
  "UI/UX Design",
  "AI & Data",
  "DevOps",
];

const ACCENTS = [
  { label: "Indigo", hex: "#4f46e5" },
  { label: "Sky", hex: "#0284c7" },
  { label: "Emerald", hex: "#059669" },
  { label: "Amber", hex: "#d97706" },
  { label: "Violet", hex: "#7c3aed" },
];

export function InstructorStudioClient({
  instructorName,
  existingCourses,
}: InstructorStudioClientProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState("Beginner");
  const [accentColor, setAccentColor] = useState(ACCENTS[0].hex);
  const [moduleTitle, setModuleTitle] = useState("Core Fundamentals");
  const [outcomesText, setOutcomesText] = useState(
    "Build a solid mental model\nShip a working project step by step"
  );
  const [lessons, setLessons] = useState<DraftLesson[]>([
    {
      title: "Introduction & Setup",
      type: "VIDEO",
      durationMin: 10,
      summary: "Overview of goals, architecture, and local environment setup.",
      content:
        "## Welcome\n\nIn this opening lesson we cover the course roadmap and set up our workspace.",
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);

  function addLesson() {
    setLessons((prev) => [
      ...prev,
      {
        title: `Lesson ${prev.length + 1}`,
        type: "VIDEO",
        durationMin: 12,
        summary: "Practical walkthrough with code examples.",
        content: "## Key Concepts\n\nStep-by-step walkthrough and summary.",
      },
    ]);
  }

  function updateLesson(index: number, patch: Partial<DraftLesson>) {
    setLessons((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  }

  function removeLesson(index: number) {
    setLessons((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreatedSlug(null);
    setSubmitting(true);

    try {
      const outcomes = outcomesText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const res = await fetch("/api/instructor/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          description,
          category,
          level,
          accentColor,
          moduleTitle,
          outcomes,
          lessons,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Failed to publish course.");
        return;
      }

      setCreatedSlug(data.course.slug);
      setTitle("");
      setSubtitle("");
      setDescription("");
      router.refresh();
    } catch {
      setError("Network error while publishing course.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Instructor Studio
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Publish a New Course, {instructorName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create structured courses and lessons that immediately appear in the
            LearnCraft catalog.
          </p>
        </div>
        <Link
          href="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View Live Catalog &rarr;
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handlePublish}
          className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-xs"
        >
          {error ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          ) : null}

          {createdSlug ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>Course published to SQLite and live in the catalog!</span>
              </div>
              <Link
                href={`/courses/${createdSlug}`}
                className="font-semibold text-emerald-700 underline"
              >
                Open Course &rarr;
              </Link>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="course-title"
                className="text-sm font-semibold text-slate-800"
              >
                Course Title
              </label>
              <input
                id="course-title"
                type="text"
                required
                minLength={4}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern React Performance Engineering"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="course-subtitle"
                className="text-sm font-semibold text-slate-800"
              >
                Short Subtitle
              </label>
              <input
                id="course-subtitle"
                type="text"
                required
                minLength={6}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="One-sentence summary of what students will build"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="course-desc"
                className="text-sm font-semibold text-slate-800"
              >
                Full Description
              </label>
              <textarea
                id="course-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe who this course is for and the core outcomes..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="course-category"
                className="text-sm font-semibold text-slate-800"
              >
                Category
              </label>
              <select
                id="course-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="course-level"
                className="text-sm font-semibold text-slate-800"
              >
                Difficulty Level
              </label>
              <select
                id="course-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="module-title"
                className="text-sm font-semibold text-slate-800"
              >
                First Module Title
              </label>
              <input
                id="module-title"
                type="text"
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-semibold text-slate-800">
                Theme Color
              </span>
              <div className="flex items-center gap-2 pt-1">
                {ACCENTS.map((item) => (
                  <button
                    key={item.hex}
                    type="button"
                    onClick={() => setAccentColor(item.hex)}
                    aria-label={`Select ${item.label}`}
                    className={`h-8 w-8 rounded-full border-2 cursor-pointer ${
                      accentColor === item.hex
                        ? "border-slate-900 scale-110"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: item.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="course-outcomes"
                className="text-sm font-semibold text-slate-800"
              >
                Learning Outcomes (one per line)
              </label>
              <textarea
                id="course-outcomes"
                rows={2}
                value={outcomesText}
                onChange={(e) => setOutcomesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Lessons ({lessons.length})
              </h2>
              <button
                type="button"
                onClick={addLesson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Lesson
              </button>
            </div>

            <div className="space-y-4">
              {lessons.map((lesson, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Lesson {idx + 1}
                    </span>
                    {lessons.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeLesson(idx)}
                        className="text-xs text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    ) : null}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      value={lesson.title}
                      onChange={(e) =>
                        updateLesson(idx, { title: e.target.value })
                      }
                      placeholder="Lesson title"
                      className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <select
                      value={lesson.type}
                      onChange={(e) =>
                        updateLesson(idx, {
                          type:
                            e.target.value === "ARTICLE" ? "ARTICLE" : "VIDEO",
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="VIDEO">Video</option>
                      <option value="ARTICLE">Article</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={lesson.durationMin}
                      onChange={(e) =>
                        updateLesson(idx, {
                          durationMin: Number(e.target.value) || 10,
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <input
                    type="text"
                    value={lesson.summary}
                    onChange={(e) =>
                      updateLesson(idx, { summary: e.target.value })
                    }
                    placeholder="Short lesson summary"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            {submitting ? "Publishing Course..." : "Publish Course"}
          </button>
        </form>

        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Published Catalog ({existingCourses.length})
            </h2>
            <ul className="divide-y divide-slate-100">
              {existingCourses.map((course) => (
                <li key={course.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/courses/${course.slug}`}
                    className="block group space-y-0.5"
                  >
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                      {course.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {course.category} &bull; {course.level} &bull;{" "}
                      {course.totalLessons} lessons
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
