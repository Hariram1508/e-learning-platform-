import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/learner";

interface EnrollmentBody {
  courseId?: string;
  lastLessonId?: string | null;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json(
        { error: "Please sign in to enroll in this course." },
        { status: 401 }
      );
    }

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

    const firstLessonId = course.modules[0]?.lessons[0]?.id ?? null;
    const targetLessonId = body.lastLessonId ?? firstLessonId;

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        learnerId_courseId: {
          learnerId: user.id,
          courseId: course.id,
        },
      },
    });

    const [enrollment] = await prisma.$transaction([
      prisma.enrollment.upsert({
        where: {
          learnerId_courseId: {
            learnerId: user.id,
            courseId: course.id,
          },
        },
        update: targetLessonId ? { lastLessonId: targetLessonId } : {},
        create: {
          learnerId: user.id,
          courseId: course.id,
          lastLessonId: targetLessonId,
        },
      }),
      ...(existingEnrollment
        ? []
        : [
            prisma.course.update({
              where: { id: course.id },
              data: { studentsCount: { increment: 1 } },
            }),
          ]),
    ]);

    return Response.json({ enrollment });
  } catch (error) {
    console.error("POST /api/enrollments error:", error);
    return Response.json({ error: "Failed to save enrollment" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  return POST(request);
}
