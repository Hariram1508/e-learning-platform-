import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";

const prisma = new PrismaClient();

type SeedLesson = {
  title: string;
  type: "VIDEO" | "ARTICLE";
  durationMin: number;
  videoUrl: string | null;
  summary: string;
  content: string;
};

type SeedModule = {
  title: string;
  lessons: SeedLesson[];
};

type SeedCourse = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  instructor: string;
  instructorRole: string;
  accentColor: string;
  rating: number;
  studentsCount: number;
  featured: boolean;
  outcomes: string[];
  modules: SeedModule[];
};

const SAMPLE_VIDEO_URLS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
];

const courses: SeedCourse[] = [
  {
    slug: "fullstack-nextjs-prisma",
    title: "Full-Stack Next.js & Prisma",
    subtitle: "Build production web apps with App Router, Server Components, and SQLite.",
    description:
      "Master modern full-stack React architecture from database schema modeling to streaming Server Components, Route Handlers, and optimistic UI updates.",
    category: "Web Development",
    level: "Intermediate",
    instructor: "Karthik Sundaram",
    instructorRole: "Principal Staff Engineer",
    accentColor: "#4f46e5",
    rating: 4.9,
    studentsCount: 3420,
    featured: true,
    outcomes: [
      "Model relational schemas and seed scripts with Prisma ORM",
      "Combine Server Components and Client Components without waterfalls",
      "Build type-safe REST Route Handlers for mutations and progress state",
      "Deploy resilient full-stack applications with Tailwind CSS",
    ],
    modules: [
      {
        title: "Architecture & Data Modeling",
        lessons: [
          {
            title: "App Router Mental Model & Server Boundaries",
            type: "VIDEO",
            durationMin: 12,
            videoUrl: SAMPLE_VIDEO_URLS[0],
            summary:
              "Understand how Server Components stream HTML while keeping database queries and secrets strictly on the server.",
            content: `## Why Server Components Matter

By default, every file inside \`src/app\` is a **React Server Component (RSC)**. Server Components run only on the server, which means you can query SQLite directly via Prisma without shipping database drivers to the browser.

### Key Takeaways
- Keep data fetching close to where data is rendered.
- Push \`"use client"\` down to the smallest interactive leaf components (buttons, players, filters).
- Avoid fetch waterfalls by resolving independent queries concurrently with \`Promise.all\`.

\`\`\`tsx
// Server Component fetching directly from Prisma
export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await prisma.course.findUnique({ where: { slug } });
  return <CourseView course={course} />;
}
\`\`\``,
          },
          {
            title: "Designing Relational Schemas with Prisma",
            type: "VIDEO",
            durationMin: 16,
            videoUrl: SAMPLE_VIDEO_URLS[1],
            summary:
              "Structure courses, modules, lessons, and learner progress with clean foreign keys and unique composite constraints.",
            content: `## Modeling E-Learning Data

A reliable e-learning schema separates **curriculum structure** from **learner state**:

1. **Course -> Module -> Lesson**: Ordered hierarchy using integer \`order\` columns.
2. **Enrollment**: Unique pair \`(learnerId, courseId)\` tracking \`lastLessonId\`.
3. **LessonProgress**: Unique pair \`(learnerId, lessonId)\` storing \`completed\`, \`watchedSec\`, and personal \`note\`.

\`\`\`prisma
model LessonProgress {
  id         String   @id @default(cuid())
  learnerId  String
  lessonId   String
  completed  Boolean  @default(false)
  watchedSec Int      @default(0)
  @@unique([learnerId, lessonId])
}
\`\`\``,
          },
          {
            title: "Idempotent Database Seeding",
            type: "ARTICLE",
            durationMin: 8,
            videoUrl: null,
            summary:
              "Write repeatable seed scripts using upsert so local resets never create duplicate records.",
            content: `## Repeatable Local Setup

Using \`prisma.course.upsert\` keyed on a unique \`slug\` guarantees that running \`npx prisma db seed\` multiple times leaves your local database consistent.

### Checklist
- Always clear or upsert child records cleanly.
- Seed a realistic default learner so the UI demonstrates live progress immediately.
- Calculate derived metadata such as \`totalMinutes\` during seeding.`,
          },
        ],
      },
      {
        title: "Interactive APIs & Progress Sync",
        lessons: [
          {
            title: "Building Typed Route Handlers",
            type: "VIDEO",
            durationMin: 14,
            videoUrl: SAMPLE_VIDEO_URLS[2],
            summary:
              "Create POST and PATCH endpoints that validate payloads and persist lesson completion safely.",
            content: `## Route Handlers in App Router

Route handlers expose REST endpoints under \`src/app/api/**/route.ts\`. Always validate inputs and return explicit HTTP status codes.

\`\`\`ts
export async function POST(request: Request) {
  const body = await request.json();
  if (!body.lessonId) {
    return Response.json({ error: "lessonId is required" }, { status: 400 });
  }
  return Response.json({ ok: true });
}
\`\`\``,
          },
          {
            title: "Optimistic UI & Router Refresh",
            type: "VIDEO",
            durationMin: 11,
            videoUrl: SAMPLE_VIDEO_URLS[3],
            summary:
              "Keep completion checkboxes and progress bars snappy while synchronizing with SQLite in the background.",
            content: `## Instant Learner Feedback

Learners expect completion toggles to respond in under 50ms. Update local React state immediately, send the \`fetch\` mutation to \`/api/progress\`, and call \`router.refresh()\` so Server Components stay in sync.`,
          },
        ],
      },
    ],
  },
  {
    slug: "typescript-patterns-production",
    title: "TypeScript Patterns for Production",
    subtitle: "Write expressive, bug-resistant TypeScript with discriminated unions and generics.",
    description:
      "Move beyond basic type annotations. Learn how strict compiler flags, narrow type guards, and utility types eliminate whole classes of runtime errors.",
    category: "Web Development",
    level: "Intermediate",
    instructor: "Priya Natarajan",
    instructorRole: "Staff Frontend Architect",
    accentColor: "#0284c7",
    rating: 4.8,
    studentsCount: 2180,
    featured: true,
    outcomes: [
      "Model API states cleanly using discriminated unions",
      "Build reusable generic helpers without losing type inference",
      "Narrow unknown external payloads safely at runtime",
    ],
    modules: [
      {
        title: "Type Narrowing & Domain Modeling",
        lessons: [
          {
            title: "Discriminated Unions Over Optional Flags",
            type: "VIDEO",
            durationMin: 13,
            videoUrl: SAMPLE_VIDEO_URLS[1],
            summary:
              "Replace ambiguous boolean flags like isLoading and error with impossible-to-misuse state unions.",
            content: `## Making Invalid States Unrepresentable

Instead of \`{ loading: boolean; data?: T; error?: string }\`, model async states as a discriminated union:

\`\`\`ts
type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
\`\`\`

TypeScript narrows \`state.data\` automatically inside \`case "success"\`.`,
          },
          {
            title: "Exhaustiveness Checking with never",
            type: "ARTICLE",
            durationMin: 9,
            videoUrl: null,
            summary:
              "Catch missing switch branches at compile time whenever a union grows.",
            content: `## Guarding Switch Statements

Add an \`assertNever(value: never): never\` helper in your \`default\` branch. The moment someone adds a new lesson type or status variant, the compiler points directly to every switch block that needs updating.`,
          },
          {
            title: "Generic API Response Wrappers",
            type: "VIDEO",
            durationMin: 15,
            videoUrl: SAMPLE_VIDEO_URLS[2],
            summary:
              "Share request and response contracts cleanly between Next.js Route Handlers and client hooks.",
            content: `## Shared Contracts

Define lightweight DTO types in \`src/lib/types.ts\` so API responses and UI components stay locked together without duplication.`,
          },
        ],
      },
    ],
  },
  {
    slug: "rest-apis-and-sql-mastery",
    title: "SQLite, SQL & API Performance",
    subtitle: "Design fast queries, composite indexes, and transactional mutations.",
    description:
      "Learn how relational databases execute queries under the hood, why indexes accelerate lookups, and how to prevent N+1 query bottlenecks in API backends.",
    category: "Backend & APIs",
    level: "Beginner",
    instructor: "Arjun Menon",
    instructorRole: "Database Reliability Lead",
    accentColor: "#059669",
    rating: 4.8,
    studentsCount: 1850,
    featured: false,
    outcomes: [
      "Eliminate N+1 queries using batched joins and includes",
      "Choose effective composite indexes for read-heavy dashboards",
      "Wrap multi-step updates inside atomic database transactions",
    ],
    modules: [
      {
        title: "Relational Fundamentals",
        lessons: [
          {
            title: "Understanding Indexes & Lookup Costs",
            type: "VIDEO",
            durationMin: 14,
            videoUrl: SAMPLE_VIDEO_URLS[0],
            summary:
              "See how B-tree indexes turn full table scans into logarithmic lookups.",
            content: `## Why Indexes Speed Up Catalog Filters

Without an index, finding all progress rows for a learner scans every row. Adding \`@@index([learnerId])\` creates a sorted B-tree structure for instant lookups.`,
          },
          {
            title: "Atomic Transactions for Enrollments",
            type: "VIDEO",
            durationMin: 12,
            videoUrl: SAMPLE_VIDEO_URLS[3],
            summary:
              "Ensure enrollment creation and initial lesson state succeed or roll back together.",
            content: `## All-or-Nothing Writes

\`\`\`ts
await prisma.$transaction([
  prisma.enrollment.upsert({ ... }),
  prisma.lessonProgress.upsert({ ... }),
]);
\`\`\``,
          },
          {
            title: "Designing Clean Error Payloads",
            type: "ARTICLE",
            durationMin: 7,
            videoUrl: null,
            summary:
              "Return predictable JSON errors and proper HTTP status codes across all endpoints.",
            content: `## Consistent API Contracts

Use \`400\` for malformed input, \`404\` when a course or lesson slug does not exist, and \`500\` only for unexpected server faults.`,
          },
        ],
      },
    ],
  },
  {
    slug: "practical-ui-design-systems",
    title: "UI Engineering & Design Systems",
    subtitle: "Craft accessible, high-contrast interfaces with Tailwind CSS v4 tokens.",
    description:
      "Bridge visual design and frontend engineering. Learn typographic hierarchy, spacing scales, keyboard navigation, and responsive grid systems.",
    category: "UI/UX Design",
    level: "Beginner",
    instructor: "Meera Krishnan",
    instructorRole: "Design Systems Lead",
    accentColor: "#d97706",
    rating: 4.9,
    studentsCount: 2640,
    featured: true,
    outcomes: [
      "Build cohesive color and spacing tokens with Tailwind CSS",
      "Design readable lesson players with distraction-free layouts",
      "Ensure keyboard focus states and accessible contrast ratios",
    ],
    modules: [
      {
        title: "Visual Hierarchy & Layout",
        lessons: [
          {
            title: "Typography, Contrast & Reading Rhythm",
            type: "VIDEO",
            durationMin: 10,
            videoUrl: SAMPLE_VIDEO_URLS[2],
            summary:
              "Size headings, line heights, and measure widths so technical lessons stay effortless to read.",
            content: `## Readable Lesson Surfaces

Keep long-form reading columns between **60 and 75 characters** wide (\`max-w-3xl\`) and use generous line height (\`leading-relaxed\`) for comfortable scanning.`,
          },
          {
            title: "Responsive Split-Pane Video Layouts",
            type: "VIDEO",
            durationMin: 15,
            videoUrl: SAMPLE_VIDEO_URLS[1],
            summary:
              "Pair a 16:9 media stage with a sticky curriculum sidebar on desktop and tabbed navigation on mobile.",
            content: `## Designing the Learning Workspace

A great course player keeps three actions always within reach:
1. Video / lesson playback
2. Lesson completion & personal notes
3. Next / previous lesson navigation`,
          },
        ],
      },
    ],
  },
  {
    slug: "applied-ai-engineering-apps",
    title: "Applied AI Engineering for Web Apps",
    subtitle: "Build streaming assistants, structured outputs, and retrieval pipelines.",
    description:
      "Learn practical patterns for integrating LLMs into real products: prompt evaluation, token streaming, tool calling, and latency optimization.",
    category: "AI & Data",
    level: "Advanced",
    instructor: "Vikramaditya Rao",
    instructorRole: "AI Systems Engineer",
    accentColor: "#7c3aed",
    rating: 4.9,
    studentsCount: 4120,
    featured: true,
    outcomes: [
      "Stream token responses cleanly to React clients",
      "Enforce deterministic JSON schemas for tool execution",
      "Measure prompt quality with automated test suites",
    ],
    modules: [
      {
        title: "Streaming & Structured Outputs",
        lessons: [
          {
            title: "Streaming Responses Over HTTP",
            type: "VIDEO",
            durationMin: 17,
            videoUrl: SAMPLE_VIDEO_URLS[0],
            summary:
              "Reduce perceived latency from seconds to milliseconds using ReadableStream responses.",
            content: `## Streaming UX Fundamentals

Users judge responsiveness by **time-to-first-token (TTFT)**. Streaming partial chunks keeps interfaces responsive while long generations complete.`,
          },
          {
            title: "Reliable Tool Calling & Guardrails",
            type: "VIDEO",
            durationMin: 19,
            videoUrl: SAMPLE_VIDEO_URLS[3],
            summary:
              "Validate model-generated arguments strictly before invoking database mutations.",
            content: `## Safe Agentic Workflows

Treat every tool argument from an LLM as untrusted user input: validate schemas, enforce authorization boundaries, and log structured traces.`,
          },
        ],
      },
    ],
  },
  {
    slug: "docker-ci-devops-essentials",
    title: "Docker & CI/CD Essentials",
    subtitle: "Containerize full-stack apps and automate builds, tests, and releases.",
    description:
      "Understand multi-stage Docker builds, environment configuration, automated linting, and zero-downtime deployment pipelines.",
    category: "DevOps",
    level: "Intermediate",
    instructor: "Deepak Rajendran",
    instructorRole: "Cloud Infrastructure Lead",
    accentColor: "#e11d48",
    rating: 4.7,
    studentsCount: 1590,
    featured: false,
    outcomes: [
      "Write slim multi-stage Dockerfiles for Node.js and Next.js",
      "Separate build-time and runtime environment variables cleanly",
      "Automate type-checking, linting, and production builds in CI",
    ],
    modules: [
      {
        title: "Containers & Pipelines",
        lessons: [
          {
            title: "Multi-Stage Docker Builds Explained",
            type: "VIDEO",
            durationMin: 13,
            videoUrl: SAMPLE_VIDEO_URLS[1],
            summary:
              "Shrink production container images by separating dependency compilation from the runtime stage.",
            content: `## Lean Production Containers

Use a builder stage for \`npm ci\` and \`npm run build\`, then copy only \`.next/standalone\` and static assets into the final Alpine runtime image.`,
          },
          {
            title: "Automated Quality Gates in CI",
            type: "ARTICLE",
            durationMin: 9,
            videoUrl: null,
            summary:
              "Run typecheck, ESLint, and database migrations automatically on every pull request.",
            content: `## Fast Feedback Loops

Always run \`tsc --noEmit\`, \`npm run lint\`, and \`npm run build\` before merging to main so broken builds never reach production.`,
          },
        ],
      },
    ],
  },
];

async function main() {
  console.log("Seeding LearnCraft e-learning database...");

  const demoPasswordHash = hashPassword("password123");

  const student = await prisma.learner.upsert({
    where: { email: "alex@learncraft.dev" },
    update: {
      name: "Alex Rivera",
      passwordHash: demoPasswordHash,
      role: "STUDENT",
      headline: "Full-Stack Developer",
    },
    create: {
      email: "alex@learncraft.dev",
      name: "Alex Rivera",
      passwordHash: demoPasswordHash,
      role: "STUDENT",
      headline: "Full-Stack Developer",
    },
  });

  await prisma.learner.upsert({
    where: { email: "karthik@learncraft.dev" },
    update: {
      name: "Karthik Sundaram",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
      headline: "Principal Staff Engineer",
    },
    create: {
      email: "karthik@learncraft.dev",
      name: "Karthik Sundaram",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
      headline: "Principal Staff Engineer",
    },
  });

  await prisma.course.deleteMany();

  let firstCourseId: string | null = null;
  let firstLessonIds: string[] = [];

  for (const courseData of courses) {
    const totalMinutes = courseData.modules.reduce(
      (sum, mod) => sum + mod.lessons.reduce((lSum, l) => lSum + l.durationMin, 0),
      0
    );

    const createdCourse = await prisma.course.create({
      data: {
        slug: courseData.slug,
        title: courseData.title,
        subtitle: courseData.subtitle,
        description: courseData.description,
        category: courseData.category,
        level: courseData.level,
        instructor: courseData.instructor,
        instructorRole: courseData.instructorRole,
        accentColor: courseData.accentColor,
        rating: courseData.rating,
        studentsCount: courseData.studentsCount,
        featured: courseData.featured,
        outcomes: JSON.stringify(courseData.outcomes),
        totalMinutes,
        modules: {
          create: courseData.modules.map((mod, modIdx) => ({
            title: mod.title,
            order: modIdx + 1,
            lessons: {
              create: mod.lessons.map((lesson, lessonIdx) => ({
                title: lesson.title,
                type: lesson.type,
                durationMin: lesson.durationMin,
                videoUrl: lesson.videoUrl,
                summary: lesson.summary,
                content: lesson.content,
                order: lessonIdx + 1,
              })),
            },
          })),
        },
      },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: { orderBy: { order: "asc" } },
          },
        },
      },
    });

    if (courseData.slug === "fullstack-nextjs-prisma") {
      firstCourseId = createdCourse.id;
      firstLessonIds = createdCourse.modules.flatMap((m) =>
        m.lessons.map((l) => l.id)
      );
    }
  }

  if (firstCourseId && firstLessonIds.length >= 2) {
    await prisma.enrollment.upsert({
      where: {
        learnerId_courseId: {
          learnerId: student.id,
          courseId: firstCourseId,
        },
      },
      update: {
        lastLessonId: firstLessonIds[1],
      },
      create: {
        learnerId: student.id,
        courseId: firstCourseId,
        lastLessonId: firstLessonIds[1],
      },
    });

    await prisma.lessonProgress.upsert({
      where: {
        learnerId_lessonId: {
          learnerId: student.id,
          lessonId: firstLessonIds[0],
        },
      },
      update: {},
      create: {
        learnerId: student.id,
        lessonId: firstLessonIds[0],
        completed: true,
        watchedSec: 720,
        note: "Key rule: Keep Server Components as default and only add 'use client' for interactive leaves.",
        completedAt: new Date(),
      },
    });
  }

  console.log(`Seeded ${courses.length} courses and demo accounts successfully.`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
