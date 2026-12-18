interface ProgressBarProps {
  percent: number;
  accentColor?: string;
  size?: "sm" | "md";
  label?: string;
}

export function ProgressBar({
  percent,
  accentColor = "#4f46e5",
  size = "sm",
  label,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const heightClass = size === "md" ? "h-2.5" : "h-1.5";

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? `Course progress: ${clamped}%`}
      className={`w-full overflow-hidden rounded-full bg-slate-200 ${heightClass}`}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out"
        style={{
          width: `${clamped}%`,
          backgroundColor: clamped === 100 ? "#059669" : accentColor,
        }}
      />
    </div>
  );
}

