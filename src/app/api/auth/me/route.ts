import { unstable_rethrow } from "next/navigation";
import { getCurrentUser } from "@/lib/learner";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return Response.json({ user });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/auth/me error:", error);
    return Response.json({ user: null });
  }
}
