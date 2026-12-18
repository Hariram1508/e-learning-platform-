import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const DEFAULT_LEARNER_ID = "default-learner";
export const LEARNER_COOKIE_NAME = "learncraft_learner_id";

export async function getActiveLearnerId(): Promise<string> {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get(LEARNER_COOKIE_NAME)?.value?.trim();
    return id || DEFAULT_LEARNER_ID;
  } catch {
    return DEFAULT_LEARNER_ID;
  }
}

export async function ensureLearner(learnerId: string, name?: string) {
  return prisma.learner.upsert({
    where: { id: learnerId },
    update: name ? { name } : {},
    create: {
      id: learnerId,
      name: name ?? (learnerId === DEFAULT_LEARNER_ID ? "Alex Rivera" : "Learner"),
    },
  });
}
