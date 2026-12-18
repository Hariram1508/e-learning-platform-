import { prisma } from "@/lib/prisma";
import { ensureLearner, getActiveLearnerId } from "@/lib/learner";

export async function GET() {
  try {
    const learnerId = await getActiveLearnerId();
    const learner = await ensureLearner(learnerId);
    return Response.json({ learner });
  } catch (error) {
    console.error("GET /api/learner error:", error);
    return Response.json({ error: "Failed to load learner" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { name?: string };
    const name = body.name?.trim();
    if (!name || name.length > 60) {
      return Response.json(
        { error: "Name must be between 1 and 60 characters" },
        { status: 400 }
      );
    }

    const learnerId = await getActiveLearnerId();
    const learner = await prisma.learner.upsert({
      where: { id: learnerId },
      update: { name },
      create: { id: learnerId, name },
    });

    return Response.json({ learner });
  } catch (error) {
    console.error("PATCH /api/learner error:", error);
    return Response.json({ error: "Failed to update learner" }, { status: 500 });
  }
}
