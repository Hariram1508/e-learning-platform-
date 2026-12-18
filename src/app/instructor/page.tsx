import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Lock } from "lucide-react";
import { getCatalogCourses } from "@/lib/courses";
import { getCurrentUser } from "@/lib/learner";
import { InstructorStudioClient } from "@/components/InstructorStudioClient";

async function InstructorStudioLoader() {
  const user = await getCurrentUser();
  if (!user) {
    return redirect("/login?next=/instructor");
  }

  if (user.role !== "INSTRUCTOR") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Lock className="h-7 w-7" />
        </span>
        <h1 className="text-2xl font-bold text-slate-900">
          Instructor Account Required
        </h1>
        <p className="text-sm text-slate-600">
          You are currently signed in as <strong>{user.name}</strong> (Student).
          Sign out and use the <strong>Demo Instructor Login</strong> (
          <code>karthik@learncraft.dev</code>) or register an Instructor account
          to publish courses.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/my-learning"
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Go to My Learning
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  const courses = await getCatalogCourses(user.id);
  return (
    <InstructorStudioClient
      instructorName={user.name}
      existingCourses={courses}
    />
  );
}

export default function InstructorPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-pulse space-y-6">
          <div className="h-24 rounded-2xl bg-slate-200" />
          <div className="h-96 rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <InstructorStudioLoader />
    </Suspense>
  );
}
