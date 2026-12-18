"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, PlayCircle } from "lucide-react";
import { useState } from "react";

interface EnrollStartButtonProps {
  courseId: string;
  courseSlug: string;
  enrolled: boolean;
  targetLessonId: string | null;
  progressPercent: number;
}

export function EnrollStartButton({
  courseId,
  courseSlug,
  enrolled,
  targetLessonId,
  progressPercent,
}: EnrollStartButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const destination = targetLessonId
    ? `/courses/${courseSlug}/learn/${targetLessonId}`
    : `/courses/${courseSlug}/learn`;

  async function handleStart() {
    if (enrolled) {
      router.push(destination);
      return;
    }

    setLoading(true);
    try {
      await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          lastLessonId: targetLessonId,
        }),
      });
      router.push(destination);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const label = !enrolled
    ? "Enroll Free & Start Learning"
    : progressPercent === 100
      ? "Review Course"
      : "Continue Learning";

  return (
    <button
      type="button"
      onClick={handleStart}
      disabled={loading}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
    >
      <PlayCircle className="h-5 w-5" />
      <span>{loading ? "Starting course..." : label}</span>
      <ArrowRight className="h-4 w-4" />
    </button>
  );
}
