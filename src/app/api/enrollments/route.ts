import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  ensureLearner,
  getActiveLearnerId,
  LEARNER_COOKIE_NAME,
} from "@/lib/learner";

interface EnrollmentBody {
  courseId?: string;
  lastLessonId?: string | null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as EnrollmentBody;
    const courseId = body.courseId?.trim();

    if (!courseId) {
      return Response.json({ error: "courseId is required" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: { orderBy: { order: "asc" }, take: 1 },
          },
        },
      },
    });

    if (!course) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    const learnerId = await getActiveLearnerId();
    await ensureLearner(learnerId);

    const firstLessonId = course.modules[0]?.lessons[0]?.id ?? null;
    const targetLessonId = body.lastLessonId ?? firstLessonId;

    const enrollment = await prisma.enrollment.upsert({
      where: {
        learnerId_courseId: {
          learnerId,
          courseId: course.id,
        },
      },
      update: targetLessonId ? { lastLessonId: targetLessonId } : {},
      create: {
        learnerId,
        courseId: course.id,
        lastLessonId: targetLessonId,
      },
    });

    const cookieStore = await cookies();
    cookieStore.set(LEARNER_COOKIE_NAME, learnerId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return Response.json({ enrollment });
  } catch (error) {
    console.error("POST /api/enrollments error:", error);
    return Response.json({ error: "Failed to save enrollment" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  return POST(request);
}
