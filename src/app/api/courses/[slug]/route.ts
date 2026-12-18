import type { NextRequest } from "next/server";
import { getCourseBySlug } from "@/lib/courses";
import { getActiveLearnerId } from "@/lib/learner";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/courses/[slug]">
) {
  try {
    const { slug } = await ctx.params;
    const learnerId = await getActiveLearnerId();
    const course = await getCourseBySlug(slug, learnerId);

    if (!course) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    return Response.json({ course });
  } catch (error) {
    console.error("GET /api/courses/[slug] error:", error);
    return Response.json({ error: "Failed to load course" }, { status: 500 });
  }
}
