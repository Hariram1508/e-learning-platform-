import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/learner";
import { AuthFormClient } from "@/components/AuthFormClient";

async function RegisterContent() {
  const user = await getCurrentUser();
  if (user) {
    return redirect("/my-learning");
  }
  return <AuthFormClient mode="register" />;
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 animate-pulse">
          <div className="h-[520px] rounded-3xl bg-slate-200" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
