import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/learner";
import { AuthFormClient } from "@/components/AuthFormClient";

async function LoginContent() {
  const user = await getCurrentUser();
  if (user) {
    return redirect("/my-learning");
  }
  return <AuthFormClient mode="login" />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 animate-pulse">
          <div className="h-[520px] rounded-3xl bg-slate-200" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
