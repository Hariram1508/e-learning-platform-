"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Lock, PlayCircle } from "lucide-react";
import { useState } from "react";

interface EnrollStartButtonProps {
  courseId: string;
  courseSlug: string;
  enrolled: boolean;
  isSignedIn: boolean;
  targetLessonId: string | null;
  progressPercent: number;
}

export function EnrollStartButton({
  courseId,
  courseSlug,
  enrolled,
  isSignedIn,
  targetLessonId,
  progressPercent,
}: EnrollStartButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const destination = targetLessonId
    ? `/courses/${courseSlug}/learn/${targetLessonId}`
    : `/courses/${courseSlug}/learn`;

  async function handleStart() {
    setError(null);

    if (!isSignedIn) {
      router.push(`/login?next=${encodeURIComponent(`/courses/${courseSlug}`)}`);
      return;
    }

    if (enrolled) {
      router.push(destination);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          lastLessonId: targetLessonId,
        }),
      });
      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/courses/${courseSlug}`)}`);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Could not enroll right now.");
        return;
      }
      router.push(destination);
      router.refresh();
    } catch {
      setError("Network error while enrolling. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const label = !isSignedIn
    ? "Sign In to Enroll Free"
    : !enrolled
      ? "Enroll Free & Start Learning"
      : progressPercent === 100
        ? "Review Course"
        : "Continue Learning";

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleStart}
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
      >
        {isSignedIn ? (
          <PlayCircle className="h-5 w-5" />
        ) : (
          <Lock className="h-4 w-4" />
        )}
        <span>{loading ? "Starting course..." : label}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
