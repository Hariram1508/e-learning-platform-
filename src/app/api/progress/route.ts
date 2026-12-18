import { prisma } from "@/lib/prisma";
import { computeProgressStats } from "@/lib/courses";
import { getCurrentUser } from "@/lib/learner";

interface ProgressBody {
  lessonId?: string;
  completed?: boolean;
  watchedSec?: number;
  note?: string;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json(
        { error: "Please sign in to save your lesson progress." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as ProgressBody;
    const lessonId = body.lessonId?.trim();

    if (!lessonId) {
      return Response.json({ error: "lessonId is required" }, { status: 400 });
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: {
          select: { courseId: true },
        },
      },
    });

    if (!lesson) {
      return Response.json({ error: "Lesson not found" }, { status: 404 });
    }

    const courseId = lesson.module.courseId;

    const existing = await prisma.lessonProgress.findUnique({
      where: {
        learnerId_lessonId: {
          learnerId: user.id,
          lessonId,
        },
      },
    });

    const nextCompleted =
      typeof body.completed === "boolean" ? body.completed : (existing?.completed ?? false);
    const nextWatchedSec =
      typeof body.watchedSec === "number" && Number.isFinite(body.watchedSec)
        ? Math.max(0, Math.floor(body.watchedSec))
        : (existing?.watchedSec ?? 0);
    const nextNote = typeof body.note === "string" ? body.note : (existing?.note ?? "");

    const completedAt = nextCompleted
      ? (existing?.completedAt ?? new Date())
      : null;

    const [progress] = await prisma.$transaction([
      prisma.lessonProgress.upsert({
        where: {
          learnerId_lessonId: {
            learnerId: user.id,
            lessonId,
          },
        },
        update: {
          completed: nextCompleted,
          watchedSec: nextWatchedSec,
          note: nextNote,
          completedAt,
        },
        create: {
          learnerId: user.id,
          lessonId,
          completed: nextCompleted,
          watchedSec: nextWatchedSec,
          note: nextNote,
          completedAt,
        },
      }),
      prisma.enrollment.upsert({
        where: {
          learnerId_courseId: {
            learnerId: user.id,
            courseId,
          },
        },
        update: {
          lastLessonId: lessonId,
        },
        create: {
          learnerId: user.id,
          courseId,
          lastLessonId: lessonId,
        },
      }),
    ]);

    const courseLessons = await prisma.lesson.findMany({
      where: { module: { courseId } },
      select: { id: true },
    });
    const lessonIds = courseLessons.map((l) => l.id);

    const completedCount = await prisma.lessonProgress.count({
      where: {
        learnerId: user.id,
        lessonId: { in: lessonIds },
        completed: true,
      },
    });

    const totalLessons = lessonIds.length;
    return Response.json({
      progress: {
        completed: progress.completed,
        watchedSec: progress.watchedSec,
        note: progress.note,
        completedAt: progress.completedAt ? progress.completedAt.toISOString() : null,
      },
      courseStats: {
        completedLessons: completedCount,
        totalLessons,
        progressPercent: computeProgressStats(totalLessons, completedCount),
      },
    });
  } catch (error) {
    console.error("POST /api/progress error:", error);
    return Response.json({ error: "Failed to update progress" }, { status: 500 });
  }
}
