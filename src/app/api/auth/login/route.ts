import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";

interface LoginBody {
  email?: string;
  password?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginBody;
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const learner = await prisma.learner.findUnique({
      where: { email },
    });

    if (!learner || !verifyPassword(password, learner.passwordHash)) {
      return Response.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(learner.id);
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return Response.json({
      user: {
        id: learner.id,
        name: learner.name,
        email: learner.email,
        role: learner.role,
        headline: learner.headline,
      },
    });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return Response.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
