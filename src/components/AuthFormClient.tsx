"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { useState } from "react";

interface AuthFormClientProps {
  mode: "login" | "register";
}

export function AuthFormClient({ mode }: AuthFormClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "INSTRUCTOR">("STUDENT");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitAuth(
    endpoint: string,
    payload: Record<string, string>,
    fallbackRedirect: string
  ) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Something went wrong. Please try again.");
        return;
      }
      const target =
        nextPath && nextPath.startsWith("/") ? nextPath : fallbackRedirect;
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "login") {
      await submitAuth(
        "/api/auth/login",
        { email, password },
        "/my-learning"
      );
    } else {
      await submitAuth(
        "/api/auth/register",
        { name, email, password, role },
        role === "INSTRUCTOR" ? "/instructor" : "/my-learning"
      );
    }
  }

  async function handleDemoLogin(demoType: "STUDENT" | "INSTRUCTOR") {
    const demoEmail =
      demoType === "INSTRUCTOR"
        ? "karthik@learncraft.dev"
        : "alex@learncraft.dev";
    const fallback =
      demoType === "INSTRUCTOR" ? "/instructor" : "/my-learning";
    await submitAuth(
      "/api/auth/login",
      { email: demoEmail, password: "password123" },
      fallback
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
        {/* Left Academy Showcase */}
        <div className="relative flex flex-col justify-between bg-slate-900 p-8 text-white sm:p-10 lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl"
          />
          <div className="relative z-10 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="text-xl font-bold tracking-tight">LearnCraft</span>
            </Link>

            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200">
                <Sparkles className="h-3.5 w-3.5" />
                Modern Engineering Academy
              </span>
              <h1 className="text-2xl font-bold leading-snug sm:text-3xl">
                {mode === "login"
                  ? "Welcome back to your learning workspace."
                  : "Start mastering full-stack engineering today."}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Access structured video modules, interactive code lessons,
                persistent notes, and verified completion certificates.
              </p>
            </div>

            <ul className="space-y-3 pt-2 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Resume any lesson right where you paused
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Save personal study notes per lesson in SQLite
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Earn shareable completion certificates
              </li>
            </ul>
          </div>

          <div className="relative z-10 mt-8 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
            <p className="font-semibold text-white">Instant Demo Access</p>
            <p className="mt-1">
              Student: <code className="text-indigo-200">alex@learncraft.dev</code>
              <br />
              Instructor:{" "}
              <code className="text-indigo-200">karthik@learncraft.dev</code>
              <br />
              Password: <code className="text-indigo-200">password123</code>
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 flex flex-col justify-center">
          <div className="mx-auto w-full max-w-md space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {mode === "login" ? "Sign in to LearnCraft" : "Create your free account"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {mode === "login" ? (
                  <>
                    New to LearnCraft?{" "}
                    <Link
                      href={
                        nextPath
                          ? `/register?next=${encodeURIComponent(nextPath)}`
                          : "/register"
                      }
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Create an account
                    </Link>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <Link
                      href={
                        nextPath
                          ? `/login?next=${encodeURIComponent(nextPath)}`
                          : "/login"
                      }
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </p>
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            ) : null}

            {/* One-click Demo Logins */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin("STUDENT")}
                className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-50 cursor-pointer"
              >
                Demo Student Login
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin("INSTRUCTOR")}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
              >
                Demo Instructor Login
              </button>
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 shrink text-xs font-medium uppercase tracking-wider text-slate-400">
                or continue with email
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" ? (
                <>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-name"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={60}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Hari Ram"
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-slate-700">
                      Account Type
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(["STUDENT", "INSTRUCTOR"] as const).map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setRole(option)}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            role === option
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {option === "STUDENT" ? "Student" : "Instructor"}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-slate-700"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {loading
                    ? mode === "login"
                      ? "Signing in..."
                      : "Creating account..."
                    : mode === "login"
                      ? "Sign In"
                      : "Create Free Account"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
