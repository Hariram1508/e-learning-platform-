import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

interface RegisterBody {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
  headline?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RegisterBody;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const role = body.role === "INSTRUCTOR" ? "INSTRUCTOR" : "STUDENT";
    const headline =
      body.headline?.trim() ||
      (role === "INSTRUCTOR" ? "Course Instructor" : "Full-Stack Learner");

    if (name.length < 2 || name.length > 60) {
      return Response.json(
        { error: "Name must be between 2 and 60 characters." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const existing = await prisma.learner.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return Response.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user = await prisma.learner.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        headline,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        headline: true,
      },
    });

    const token = createSessionToken(user.id);
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return Response.json({ user }, { status: 201 });
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return Response.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
