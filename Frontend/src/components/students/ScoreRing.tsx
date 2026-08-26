import { formatMarks, getPerformance, MAX_MARKS } from "@/utils/students";
import { cn } from "@/lib/utils";

/** Circular score visualization driven purely by semantic color tokens. */
export function ScoreRing({
  marks,
  size = 148,
  strokeWidth = 12,
  className,
  showLabel = true,
}: {
  marks: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showLabel?: boolean;
}) {
  const performance = getPerformance(marks);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(marks, 0), MAX_MARKS) / MAX_MARKS;

  return (
    <div
      className={cn("relative grid place-items-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Score ${formatMarks(marks)} out of 100, ${performance.label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-muted"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out", performance.textClass)}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          fill="none"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="numeric text-3xl font-semibold leading-none">{formatMarks(marks)}</span>
        {showLabel && (
          <span className={cn("mt-1 text-xs font-medium", performance.textClass)}>
            {performance.label}
          </span>
        )}
      </div>
    </div>
  );
}

export function ScoreBar({ marks, className }: { marks: number; className?: string }) {
  const performance = getPerformance(marks);
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="h-1.5 w-full max-w-28 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all duration-500", performance.barClass)}
          style={{ width: `${Math.min(Math.max(marks, 0), MAX_MARKS)}%` }}
        />
      </div>
      <span className="numeric w-10 text-sm font-medium">{formatMarks(marks)}</span>
    </div>
  );
}
