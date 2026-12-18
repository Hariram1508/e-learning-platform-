import { Code2, Cpu, Database, Layers, Palette, Terminal } from "lucide-react";

interface CourseThumbnailProps {
  category: string;
  level: string;
  accentColor: string;
}

function renderCategoryIcon(category: string) {
  switch (category) {
    case "Web Development":
      return <Code2 className="h-3.5 w-3.5" />;
    case "Backend & APIs":
      return <Database className="h-3.5 w-3.5" />;
    case "UI/UX Design":
      return <Palette className="h-3.5 w-3.5" />;
    case "AI & Data":
      return <Cpu className="h-3.5 w-3.5" />;
    case "DevOps":
      return <Terminal className="h-3.5 w-3.5" />;
    default:
      return <Layers className="h-3.5 w-3.5" />;
  }
}

export function CourseThumbnail({
  category,
  level,
  accentColor,
}: CourseThumbnailProps) {
  return (
    <div
      className="relative flex h-40 w-full items-end justify-between overflow-hidden p-5 text-white"
      style={{
        background: `linear-gradient(135deg, ${accentColor} 0%, #0f172a 135%)`,
      }}
    >
      {/* Decorative geometric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-8 h-16 w-16 rounded-2xl border border-white/15 bg-white/5 rotate-12"
      />

      <div className="relative z-10 flex flex-col gap-2">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
          {renderCategoryIcon(category)}
          {category}
        </span>
      </div>

      <span className="relative z-10 rounded-md bg-black/25 px-2.5 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
        {level}
      </span>
    </div>
  );
}
