"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Check, GraduationCap, Pencil, User } from "lucide-react";
import { useEffect, useState } from "react";

export function Navbar() {
  const pathname = usePathname();
  const [learnerName, setLearnerName] = useState("Alex Rivera");
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/learner")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.learner?.name) {
          setLearnerName(data.learner.name);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const res = await fetch("/api/learner", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (res.ok) {
        const data = await res.json();
        setLearnerName(data.learner.name);
        setIsEditing(false);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">LearnCraft</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === "/"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              Course Catalog
            </Link>
            <Link
              href="/my-learning"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname.startsWith("/my-learning")
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              My Learning
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isEditing ? (
            <form onSubmit={saveName} className="flex items-center gap-1.5">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={60}
                autoFocus
                placeholder="Your name"
                className="w-36 rounded-lg border border-slate-300 px-2.5 py-1 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                aria-label="Save learner name"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftName(learnerName);
                setIsEditing(true);
              }}
              title="Edit learner profile name"
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                <User className="h-3.5 w-3.5" />
              </span>
              <span className="hidden sm:inline max-w-[140px] truncate">{learnerName}</span>
              <Pencil className="h-3 w-3 text-slate-400" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
