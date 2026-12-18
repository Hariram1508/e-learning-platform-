import { Suspense } from "react";
import { getCatalogCourses } from "@/lib/courses";
import { getCurrentUser } from "@/lib/learner";
import { CourseCatalogClient } from "@/components/CourseCatalogClient";

async function CatalogContent() {
  const user = await getCurrentUser();
  const courses = await getCatalogCourses(user?.id ?? null);
  return (
    <CourseCatalogClient
      courses={courses}
      learnerName={user?.name ?? null}
    />
  );
}

function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-pulse">
      <div className="h-64 rounded-3xl bg-slate-200" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="h-80 rounded-2xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogContent />
    </Suspense>
  );
}
