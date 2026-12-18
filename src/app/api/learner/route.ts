import { unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/learner";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return Response.json({ learner: user });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/learner error:", error);
    return Response.json({ error: "Failed to load learner" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = (await request.json()) as { name?: string; headline?: string };
    const name = body.name?.trim();
    if (!name || name.length > 60) {
      return Response.json(
        { error: "Name must be between 1 and 60 characters" },
        { status: 400 }
      );
    }

    const headline = body.headline?.trim();
    const learner = await prisma.learner.update({
      where: { id: user.id },
      data: {
        name,
        ...(headline ? { headline: headline.slice(0, 80) } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        headline: true,
      },
    });

    return Response.json({ learner });
  } catch (error) {
    console.error("PATCH /api/learner error:", error);
    return Response.json({ error: "Failed to update learner" }, { status: 500 });
  }
}
