import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/learner";

interface CreateCourseLessonInput {
  title?: string;
  type?: string;
  durationMin?: number;
  summary?: string;
  content?: string;
  videoUrl?: string | null;
}

interface CreateCourseBody {
  title?: string;
  subtitle?: string;
  description?: string;
  category?: string;
  level?: string;
  accentColor?: string;
  outcomes?: string[];
  moduleTitle?: string;
  lessons?: CreateCourseLessonInput[];
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json(
        { error: "Please sign in as an instructor." },
        { status: 401 }
      );
    }

    if (user.role !== "INSTRUCTOR") {
      return Response.json(
        { error: "Instructor account required to publish courses." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as CreateCourseBody;
    const title = body.title?.trim() ?? "";
    const subtitle = body.subtitle?.trim() ?? "";
    const description = body.description?.trim() ?? "";
    const category = body.category?.trim() || "Web Development";
    const level = body.level?.trim() || "Beginner";
    const accentColor = body.accentColor?.trim() || "#4f46e5";
    const moduleTitle = body.moduleTitle?.trim() || "Getting Started";
    const outcomes = Array.isArray(body.outcomes)
      ? body.outcomes.map((o) => o.trim()).filter(Boolean)
      : [];
    const rawLessons = Array.isArray(body.lessons) ? body.lessons : [];

    if (title.length < 4 || subtitle.length < 6) {
      return Response.json(
        { error: "Please provide a clear course title and subtitle." },
        { status: 400 }
      );
    }

    if (rawLessons.length === 0) {
      return Response.json(
        { error: "Add at least one lesson before publishing." },
        { status: 400 }
      );
    }

    const normalizedLessons = rawLessons.map((lesson, idx) => {
      const lessonTitle = lesson.title?.trim() || `Lesson ${idx + 1}`;
      const durationMin =
        typeof lesson.durationMin === "number" && lesson.durationMin > 0
          ? Math.min(180, Math.round(lesson.durationMin))
          : 10;
      const type = lesson.type === "ARTICLE" ? "ARTICLE" : "VIDEO";
      const summary =
        lesson.summary?.trim() || "Hands-on walkthrough and practical examples.";
      const content =
        lesson.content?.trim() ||
        `## ${lessonTitle}\n\n${summary}\n\n### Action Items\n- Review the core concepts\n- Complete the practice exercise`;
      const videoUrl =
        type === "VIDEO"
          ? lesson.videoUrl?.trim() ||
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
          : null;

      return {
        title: lessonTitle,
        type,
        durationMin,
        summary,
        content,
        videoUrl,
        order: idx + 1,
      };
    });

    const totalMinutes = normalizedLessons.reduce(
      (sum, l) => sum + l.durationMin,
      0
    );

    const baseSlug = slugify(title) || "new-course";
    const existing = await prisma.course.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.course.create({
      data: {
        slug,
        title,
        subtitle,
        description: description || subtitle,
        category,
        level,
        instructor: user.name,
        instructorRole: user.headline || "Course Instructor",
        accentColor,
        rating: 5.0,
        studentsCount: 1,
        featured: false,
        outcomes: JSON.stringify(
          outcomes.length > 0
            ? outcomes
            : ["Understand core principles", "Apply patterns in real projects"]
        ),
        totalMinutes,
        modules: {
          create: [
            {
              title: moduleTitle,
              order: 1,
              lessons: {
                create: normalizedLessons,
              },
            },
          ],
        },
      },
      select: {
        id: true,
        slug: true,
        title: true,
      },
    });

    return Response.json({ course: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/instructor/courses error:", error);
    return Response.json(
      { error: "Failed to publish course." },
      { status: 500 }
    );
  }
}
