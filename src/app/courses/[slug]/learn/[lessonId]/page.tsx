import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCourseBySlug } from "@/lib/courses";
import { getCurrentUser } from "@/lib/learner";
import { LessonPlayerClient } from "@/components/LessonPlayerClient";

async function LessonPlayerLoader({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return redirect(
      `/login?next=${encodeURIComponent(`/courses/${slug}/learn/${lessonId}`)}`
    );
  }

  const course = await getCourseBySlug(slug, user.id);

  if (!course) {
    return notFound();
  }

  const lessonExists = course.modules.some((mod) =>
    mod.lessons.some((lesson) => lesson.id === lessonId)
  );
  if (!lessonExists) {
    return notFound();
  }

  return (
    <LessonPlayerClient
      key={lessonId}
      initialCourse={course}
      activeLessonId={lessonId}
      learnerName={user.name}
    />
  );
}

export default function CourseLessonPage({
  params,
}: PageProps<"/courses/[slug]/learn/[lessonId]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-pulse grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            <div className="aspect-video rounded-2xl bg-slate-200" />
            <div className="h-40 rounded-2xl bg-slate-200" />
          </div>
          <div className="lg:col-span-4 h-96 rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <LessonPlayerLoader params={params} />
    </Suspense>
  );
}
