import { cn } from "@/lib/utils";

/** StudentOS mark: an abstract graduation cap / knowledge node hybrid. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-brand shadow-glow",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-5 text-primary-foreground" fill="none">
        <path
          d="M12 3.5 21 8l-9 4.5L3 8l9-4.5Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 10.4v4.3c0 1.9 2.5 3.3 5.5 3.3s5.5-1.4 5.5-3.3v-4.3"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="19.6" cy="13.4" r="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-semibold tracking-tight">StudentOS</span>
          <span className="mt-1 text-[11px] text-muted-foreground">
            A smarter way to manage students.
          </span>
        </span>
      )}
    </span>
  );
}
