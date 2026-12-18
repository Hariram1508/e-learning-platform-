import { prisma } from "@/lib/prisma";

export interface LessonProgressDTO {
  completed: boolean;
  watchedSec: number;
  note: string;
  completedAt: string | null;
}

export interface LessonDTO {
  id: string;
  moduleId: string;
  title: string;
  type: "VIDEO" | "ARTICLE";
  durationMin: number;
  videoUrl: string | null;
  summary: string;
  content: string;
  order: number;
  progress: LessonProgressDTO;
}

export interface ModuleDTO {
  id: string;
  title: string;
  order: number;
  lessons: LessonDTO[];
}

export interface CourseSummaryDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: string;
  instructor: string;
  instructorRole: string;
  accentColor: string;
  totalMinutes: number;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  enrolled: boolean;
  lastLessonId: string | null;
  firstLessonId: string | null;
}

export interface CourseDetailDTO extends CourseSummaryDTO {
  outcomes: string[];
  modules: ModuleDTO[];
}

function parseOutcomes(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function computeProgressStats(totalLessons: number, completedLessons: number) {
  if (totalLessons <= 0) {
    return 0;
  }
  return Math.round((completedLessons / totalLessons) * 100);
}

export async function getCatalogCourses(learnerId: string): Promise<CourseSummaryDTO[]> {
  const [courses, enrollments, progressRows] = await Promise.all([
    prisma.course.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              select: { id: true },
            },
          },
        },
      },
    }),
    prisma.enrollment.findMany({
      where: { learnerId },
    }),
    prisma.lessonProgress.findMany({
      where: { learnerId, completed: true },
      select: { lessonId: true },
    }),
  ]);

  const enrollmentByCourse = new Map(enrollments.map((e) => [e.courseId, e]));
  const completedSet = new Set(progressRows.map((p) => p.lessonId));

  return courses.map((course) => {
    const lessonIds = course.modules.flatMap((mod) => mod.lessons.map((l) => l.id));
    const totalLessons = lessonIds.length;
    const completedLessons = lessonIds.filter((id) => completedSet.has(id)).length;
    const enrollment = enrollmentByCourse.get(course.id);

    return {
      id: course.id,
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle,
      description: course.description,
      category: course.category,
      level: course.level,
      instructor: course.instructor,
      instructorRole: course.instructorRole,
      accentColor: course.accentColor,
      totalMinutes: course.totalMinutes,
      totalLessons,
      completedLessons,
      progressPercent: computeProgressStats(totalLessons, completedLessons),
      enrolled: Boolean(enrollment),
      lastLessonId: enrollment?.lastLessonId ?? null,
      firstLessonId: lessonIds[0] ?? null,
    };
  });
}

export async function getCourseBySlug(
  slug: string,
  learnerId: string
): Promise<CourseDetailDTO | null> {
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!course) {
    return null;
  }

  const lessonIds = course.modules.flatMap((mod) => mod.lessons.map((l) => l.id));

  const [enrollment, progressRows] = await Promise.all([
    prisma.enrollment.findUnique({
      where: {
        learnerId_courseId: {
          learnerId,
          courseId: course.id,
        },
      },
    }),
    prisma.lessonProgress.findMany({
      where: {
        learnerId,
        lessonId: { in: lessonIds },
      },
    }),
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));

  let completedLessons = 0;
  const modules: ModuleDTO[] = course.modules.map((mod) => ({
    id: mod.id,
    title: mod.title,
    order: mod.order,
    lessons: mod.lessons.map((lesson) => {
      const prog = progressMap.get(lesson.id);
      const completed = Boolean(prog?.completed);
      if (completed) completedLessons += 1;

      return {
        id: lesson.id,
        moduleId: lesson.moduleId,
        title: lesson.title,
        type: lesson.type === "ARTICLE" ? "ARTICLE" : "VIDEO",
        durationMin: lesson.durationMin,
        videoUrl: lesson.videoUrl,
        summary: lesson.summary,
        content: lesson.content,
        order: lesson.order,
        progress: {
          completed,
          watchedSec: prog?.watchedSec ?? 0,
          note: prog?.note ?? "",
          completedAt: prog?.completedAt ? prog.completedAt.toISOString() : null,
        },
      };
    }),
  }));

  const totalLessons = lessonIds.length;

  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    category: course.category,
    level: course.level,
    instructor: course.instructor,
    instructorRole: course.instructorRole,
    accentColor: course.accentColor,
    totalMinutes: course.totalMinutes,
    totalLessons,
    completedLessons,
    progressPercent: computeProgressStats(totalLessons, completedLessons),
    enrolled: Boolean(enrollment),
    lastLessonId: enrollment?.lastLessonId ?? null,
    firstLessonId: lessonIds[0] ?? null,
    outcomes: parseOutcomes(course.outcomes),
    modules,
  };
}
