import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCourseBySlug } from "@/lib/courses";
import { getCurrentUser } from "@/lib/learner";

async function LearnRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return redirect(
      `/login?next=${encodeURIComponent(`/courses/${slug}/learn`)}`
    );
  }

  const course = await getCourseBySlug(slug, user.id);
  if (!course) {
    return notFound();
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const firstIncomplete = allLessons.find((l) => !l.progress.completed);
  const targetLessonId =
    course.lastLessonId ?? firstIncomplete?.id ?? course.firstLessonId;

  if (!targetLessonId) {
    return redirect(`/courses/${slug}`);
  }

  return redirect(`/courses/${slug}/learn/${targetLessonId}`);
}

export default function CourseLearnEntryPage({
  params,
}: PageProps<"/courses/[slug]/learn">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-pulse">
          <div className="h-96 rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <LearnRedirect params={params} />
    </Suspense>
  );
}
