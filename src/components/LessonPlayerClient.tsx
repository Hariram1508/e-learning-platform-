"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  Circle,
  FileText,
  ListChecks,
  MonitorPlay,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  Save,
  StickyNote,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CourseDetailDTO, LessonDTO } from "@/lib/courses";
import { MarkdownContent } from "@/components/MarkdownContent";
import { ProgressBar } from "@/components/ProgressBar";

interface LessonPlayerClientProps {
  initialCourse: CourseDetailDTO;
  activeLessonId: string;
}

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function LessonPlayerClient({
  initialCourse,
  activeLessonId,
}: LessonPlayerClientProps) {
  const router = useRouter();
  const [course, setCourse] = useState<CourseDetailDTO>(initialCourse);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "notes">("overview");
  const [savingCompletion, setSavingCompletion] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState<"idle" | "saved" | "error">("idle");

  // Video / Interactive Deck fallback state
  const [videoFailed, setVideoFailed] = useState(false);
  const [useInteractiveMode, setUseInteractiveMode] = useState(false);
  const [deckPlaying, setDeckPlaying] = useState(false);
  const [deckSpeed, setDeckSpeed] = useState<1 | 1.25 | 1.5>(1);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedSecRef = useRef(0);

  const flatLessons = useMemo(
    () =>
      course.modules.flatMap((mod) =>
        mod.lessons.map((lesson) => ({
          ...lesson,
          moduleTitle: mod.title,
        }))
      ),
    [course.modules]
  );

  const activeIndex = useMemo(() => {
    const idx = flatLessons.findIndex((l) => l.id === activeLessonId);
    return idx >= 0 ? idx : 0;
  }, [flatLessons, activeLessonId]);

  const activeLesson = flatLessons[activeIndex];
  const prevLesson = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex < flatLessons.length - 1 ? flatLessons[activeIndex + 1] : null;

  const [noteDraft, setNoteDraft] = useState(activeLesson?.progress.note ?? "");
  const [watchedSec, setWatchedSec] = useState(activeLesson?.progress.watchedSec ?? 0);

  // Sync local draft when switching lessons
  useEffect(() => {
    if (!activeLesson) return;
    setNoteDraft(activeLesson.progress.note);
    setWatchedSec(activeLesson.progress.watchedSec);
    lastSavedSecRef.current = activeLesson.progress.watchedSec;
    setNoteStatus("idle");
    setVideoFailed(false);
    setDeckPlaying(false);
  }, [activeLesson?.id]);

  // Persist last visited lesson on enrollment
  useEffect(() => {
    if (!activeLesson) return;
    fetch("/api/enrollments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: course.id,
        lastLessonId: activeLesson.id,
      }),
    }).catch(() => {});
  }, [course.id, activeLesson?.id]);

  // Interactive Deck timer simulation when video is unavailable or interactive mode is toggled
  useEffect(() => {
    if (!deckPlaying || !activeLesson) return;
    const totalDemoSec = activeLesson.durationMin * 60;
    const interval = setInterval(() => {
      setWatchedSec((prev) => {
        const next = Math.min(totalDemoSec, prev + deckSpeed);
        if (next >= totalDemoSec) {
          setDeckPlaying(false);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [deckPlaying, deckSpeed, activeLesson]);

  if (!activeLesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-slate-900">No lessons available.</p>
        <Link href="/" className="mt-4 inline-block text-indigo-600 underline">
          Return to Catalog
        </Link>
      </div>
    );
  }

  function applyLocalProgressUpdate(
    lessonId: string,
    updater: (lesson: LessonDTO) => LessonDTO
  ) {
    setCourse((prev) => {
      let completedCount = 0;
      const updatedModules = prev.modules.map((mod) => ({
        ...mod,
        lessons: mod.lessons.map((l) => {
          const nextLesson = l.id === lessonId ? updater(l) : l;
          if (nextLesson.progress.completed) {
            completedCount += 1;
          }
          return nextLesson;
        }),
      }));
      const total = prev.totalLessons;
      return {
        ...prev,
        enrolled: true,
        modules: updatedModules,
        completedLessons: completedCount,
        progressPercent: total > 0 ? Math.round((completedCount / total) * 100) : 0,
      };
    });
  }

  async function persistProgress(payload: {
    lessonId: string;
    completed?: boolean;
    watchedSec?: number;
    note?: string;
  }) {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error("Failed to save progress");
    }
    return res.json();
  }

  async function handleToggleComplete(forceState?: boolean) {
    const targetCompleted =
      typeof forceState === "boolean"
        ? forceState
        : !activeLesson.progress.completed;

    setSavingCompletion(true);
    applyLocalProgressUpdate(activeLesson.id, (lesson) => ({
      ...lesson,
      progress: {
        ...lesson.progress,
        completed: targetCompleted,
      },
    }));

    try {
      await persistProgress({
        lessonId: activeLesson.id,
        completed: targetCompleted,
        watchedSec: Math.floor(watchedSec),
      });
      router.refresh();
    } catch {
      // Revert on failure
      applyLocalProgressUpdate(activeLesson.id, (lesson) => ({
        ...lesson,
        progress: {
          ...lesson.progress,
          completed: !targetCompleted,
        },
      }));
    } finally {
      setSavingCompletion(false);
    }
  }

  async function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    setSavingNote(true);
    setNoteStatus("idle");
    try {
      await persistProgress({
        lessonId: activeLesson.id,
        note: noteDraft,
      });
      applyLocalProgressUpdate(activeLesson.id, (lesson) => ({
        ...lesson,
        progress: {
          ...lesson.progress,
          note: noteDraft,
        },
      }));
      setNoteStatus("saved");
    } catch {
      setNoteStatus("error");
    } finally {
      setSavingNote(false);
    }
  }

  function handleVideoTimeUpdate() {
    const el = videoRef.current;
    if (!el) return;
    const current = Math.floor(el.currentTime);
    setWatchedSec(current);
    if (Math.abs(current - lastSavedSecRef.current) >= 5) {
      lastSavedSecRef.current = current;
      persistProgress({
        lessonId: activeLesson.id,
        watchedSec: current,
      }).catch(() => {});
    }
  }

  const totalLessonSec = activeLesson.durationMin * 60;
  const showInteractivePlayer =
    activeLesson.type === "VIDEO" &&
    (useInteractiveMode || videoFailed || !activeLesson.videoUrl);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      {/* Player Top Sub-bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Course Overview
            </Link>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {course.title}
              </p>
              <p className="truncate text-xs text-slate-500">
                Lesson {activeIndex + 1} of {flatLessons.length} &bull;{" "}
                {activeLesson.moduleTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
              <span>
                {course.completedLessons}/{course.totalLessons} completed
              </span>
              <span className="text-indigo-600">{course.progressPercent}%</span>
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {sidebarOpen ? (
                <>
                  <PanelRightClose className="h-4 w-4" />
                  <span className="hidden sm:inline">Hide Curriculum</span>
                </>
              ) : (
                <>
                  <PanelRightOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">Show Curriculum</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div
          className={`grid gap-6 ${
            sidebarOpen ? "lg:grid-cols-12" : "lg:grid-cols-1"
          }`}
        >
          {/* Left: Player + Lesson Content */}
          <div className={sidebarOpen ? "lg:col-span-8 space-y-6" : "space-y-6"}>
            {/* Course Completion Banner */}
            {course.progressPercent === 100 ? (
              <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Award className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold">
                      Course Completed — Great Work!
                    </p>
                    <p className="text-xs text-emerald-800">
                      You finished all {course.totalLessons} lessons in {course.title}.
                    </p>
                  </div>
                </div>
                <Link
                  href="/my-learning"
                  className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  View Achievements
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : null}

            {/* Video / Interactive Media Stage */}
            {activeLesson.type === "VIDEO" ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-md">
                {!showInteractivePlayer && activeLesson.videoUrl ? (
                  <div className="relative aspect-video bg-black">
                    <video
                      ref={videoRef}
                      key={activeLesson.id}
                      src={activeLesson.videoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={() => {
                        if (
                          videoRef.current &&
                          activeLesson.progress.watchedSec > 2 &&
                          activeLesson.progress.watchedSec < videoRef.current.duration - 2
                        ) {
                          videoRef.current.currentTime = activeLesson.progress.watchedSec;
                        }
                      }}
                      onTimeUpdate={handleVideoTimeUpdate}
                      onEnded={() => {
                        if (!activeLesson.progress.completed) {
                          handleToggleComplete(true);
                        }
                      }}
                      onError={() => setVideoFailed(true)}
                      className="h-full w-full"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video flex-col justify-between bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 p-6 text-white">
                    <div className="flex items-center justify-between text-xs text-indigo-200">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium">
                        <MonitorPlay className="h-3.5 w-3.5" />
                        Interactive Lesson Player
                      </span>
                      <span>
                        {formatDuration(watchedSec)} / {formatDuration(totalLessonSec)}
                      </span>
                    </div>

                    <div className="my-auto max-w-xl space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                        {activeLesson.moduleTitle}
                      </p>
                      <h2 className="text-xl font-bold sm:text-2xl">
                        {activeLesson.title}
                      </h2>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {activeLesson.summary}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <input
                        type="range"
                        min={0}
                        max={totalLessonSec}
                        value={Math.min(watchedSec, totalLessonSec)}
                        onChange={(e) => setWatchedSec(Number(e.target.value))}
                        aria-label="Lesson playback timeline"
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDeckPlaying((p) => !p)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                          >
                            {deckPlaying ? (
                              <>
                                <Pause className="h-3.5 w-3.5" /> Pause
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" /> Play Lesson
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setWatchedSec(0);
                              setDeckPlaying(false);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/20 cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reset
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {([1, 1.25, 1.5] as const).map((speed) => (
                            <button
                              key={speed}
                              type="button"
                              onClick={() => setDeckSpeed(speed)}
                              className={`rounded-md px-2 py-1 text-xs font-medium cursor-pointer ${
                                deckSpeed === speed
                                  ? "bg-white text-slate-900"
                                  : "bg-white/10 text-slate-300 hover:bg-white/20"
                              }`}
                            >
                              {speed}x
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between bg-slate-900 px-4 py-2 text-xs text-slate-300">
                  <span>
                    {videoFailed
                      ? "Video stream unavailable offline — switched to Interactive Lesson Player"
                      : `Video Lesson • ${activeLesson.durationMin} min`}
                  </span>
                  {!videoFailed && activeLesson.videoUrl ? (
                    <button
                      type="button"
                      onClick={() => setUseInteractiveMode((prev) => !prev)}
                      className="text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
                    >
                      {useInteractiveMode
                        ? "Switch to Video Stream"
                        : "Use Interactive Deck"}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  <FileText className="h-3.5 w-3.5" />
                  Reading Lesson &bull; {activeLesson.durationMin} min read
                </span>
                <h1 className="text-2xl font-bold text-slate-900">
                  {activeLesson.title}
                </h1>
                <p className="text-sm text-slate-600">{activeLesson.summary}</p>
              </div>
            )}

            {/* Lesson Title + Completion & Next/Prev Controls */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {activeLesson.title}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    {activeLesson.summary}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingCompletion}
                  onClick={() => handleToggleComplete()}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                    activeLesson.progress.completed
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {activeLesson.progress.completed
                    ? "Completed"
                    : "Mark as Complete"}
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                {prevLesson ? (
                  <Link
                    href={`/courses/${course.slug}/learn/${prevLesson.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Previous
                  </Link>
                ) : (
                  <span />
                )}

                {nextLesson ? (
                  <Link
                    href={`/courses/${course.slug}/learn/${nextLesson.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                  >
                    Next Lesson
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <Link
                    href={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Back to Course Overview
                  </Link>
                )}
              </div>
            </div>

            {/* Overview & Notes Tabs */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex border-b border-slate-200 bg-slate-50/60 px-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === "overview"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <ListChecks className="h-4 w-4" />
                  Lesson Guide &amp; Code
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("notes")}
                  className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === "notes"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <StickyNote className="h-4 w-4" />
                  Personal Notes
                </button>
              </div>

              <div className="p-6">
                {activeTab === "overview" ? (
                  <MarkdownContent content={activeLesson.content} />
                ) : (
                  <form onSubmit={handleSaveNote} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="lesson-note"
                        className="text-sm font-semibold text-slate-900"
                      >
                        Your notes for &ldquo;{activeLesson.title}&rdquo;
                      </label>
                      {noteStatus === "saved" ? (
                        <span className="text-xs font-medium text-emerald-600">
                          Saved to SQLite
                        </span>
                      ) : noteStatus === "error" ? (
                        <span className="text-xs font-medium text-rose-600">
                          Failed to save note
                        </span>
                      ) : null}
                    </div>
                    <textarea
                      id="lesson-note"
                      rows={6}
                      value={noteDraft}
                      onChange={(e) => {
                        setNoteDraft(e.target.value);
                        setNoteStatus("idle");
                      }}
                      placeholder="Write key takeaways, commands, or questions to revisit..."
                      className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingNote}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                      >
                        <Save className="h-4 w-4" />
                        {savingNote ? "Saving..." : "Save Note"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Right: Sticky Curriculum Sidebar */}
          {sidebarOpen ? (
            <aside className="lg:col-span-4">
              <div className="sticky top-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-200 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Course Progress
                    </h2>
                    <span className="text-sm font-bold text-slate-900">
                      {course.progressPercent}%
                    </span>
                  </div>
                  <ProgressBar
                    percent={course.progressPercent}
                    accentColor={course.accentColor}
                    size="md"
                  />
                  <p className="text-xs text-slate-500">
                    {course.completedLessons} of {course.totalLessons} lessons completed
                  </p>
                </div>

                <div className="max-h-[calc(100vh-18rem)] overflow-y-auto divide-y divide-slate-100">
                  {course.modules.map((mod) => (
                    <div key={mod.id} className="p-4 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Module {mod.order}: {mod.title}
                      </p>
                      <ul className="space-y-1">
                        {mod.lessons.map((lesson) => {
                          const isCurrent = lesson.id === activeLesson.id;
                          return (
                            <li key={lesson.id}>
                              <Link
                                href={`/courses/${course.slug}/learn/${lesson.id}`}
                                className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                                  isCurrent
                                    ? "bg-indigo-50 text-indigo-900 font-semibold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {lesson.progress.completed ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                                ) : isCurrent ? (
                                  <PlayCircle className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                                ) : (
                                  <Circle className="h-4 w-4 shrink-0 text-slate-300 mt-0.5" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="leading-snug">{lesson.title}</p>
                                  <p className="mt-0.5 text-[11px] font-normal text-slate-500">
                                    {lesson.type === "VIDEO" ? "Video" : "Article"} &bull;{" "}
                                    {lesson.durationMin}m
                                  </p>
                                </div>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}
