import { NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { getCatalogCourses } from "@/lib/courses";
import { getActiveLearnerId } from "@/lib/learner";

export async function GET(request: NextRequest) {
  try {
    const learnerId = await getActiveLearnerId();
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
    const category = searchParams.get("category")?.trim() ?? "";
    const level = searchParams.get("level")?.trim() ?? "";

    const allCourses = await getCatalogCourses(learnerId);
    const categories = Array.from(new Set(allCourses.map((c) => c.category)));

    const filtered = allCourses.filter((course) => {
      if (category && category !== "All" && course.category !== category) {
        return false;
      }
      if (level && level !== "All" && course.level !== level) {
        return false;
      }
      if (q) {
        const haystack =
          `${course.title} ${course.subtitle} ${course.instructor} ${course.category}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });

    return Response.json({
      courses: filtered,
      categories,
      learnerId,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/courses error:", error);
    return Response.json({ error: "Failed to load courses" }, { status: 500 });
  }
}

