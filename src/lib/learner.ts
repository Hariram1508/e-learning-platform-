import { cookies } from "next/headers";
import { io } from "next/cache";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  headline: string;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  await io();
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.learner.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      headline: true,
    },
  });

  return user;
}

export async function getActiveLearnerId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.id ?? null;
}
