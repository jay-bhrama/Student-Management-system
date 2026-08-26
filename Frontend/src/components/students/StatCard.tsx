import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "primary",
  children,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  accent?: "primary" | "success" | "warning" | "destructive";
  children?: ReactNode;
}) {
  const accentMap = {
    primary: "bg-primary/12 text-primary",
    success: "bg-success/12 text-success",
    warning: "bg-warning/15 text-warning",
    destructive: "bg-destructive/12 text-destructive",
  } as const;

  return (
    <div className="surface-panel group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
          <p className="numeric text-3xl font-semibold leading-none">{value}</p>
        </div>
        <span className={cn("grid size-10 place-items-center rounded-xl", accentMap[accent])}>
          <Icon className="size-5" />
        </span>
      </div>
      {hint && <div className="mt-3 text-sm text-muted-foreground">{hint}</div>}
      {children}
    </div>
  );
}
