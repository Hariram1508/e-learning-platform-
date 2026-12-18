import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center space-y-4">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <BookOpen className="h-7 w-7" />
      </span>
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="text-sm text-slate-600">
        The course or lesson you&apos;re looking for isn&apos;t available or may have moved.
      </p>
      <Link
        href="/"
        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Explore Course Catalog
      </Link>
    </div>
  );
}
