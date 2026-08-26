import { Gauge, GraduationCap, Hash, Pencil, Trash2, User } from "lucide-react";
import type { ReactNode } from "react";

import { ScoreRing } from "@/components/students/ScoreRing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Student } from "@/services/students";
import { formatMarks, getInitials, getPerformance } from "@/utils/students";

/** Reusable student profile surface: used by the detail page. */
export function StudentProfile({
  student,
  onEdit,
  onUpdateMarks,
  onDelete,
}: {
  student: Student;
  onEdit: () => void;
  onUpdateMarks: () => void;
  onDelete: () => void;
}) {
  const performance = getPerformance(student.marks);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <section className="surface-panel relative overflow-hidden rounded-2xl p-6 lg:col-span-2">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-hero opacity-70" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-gradient-brand text-2xl font-semibold text-primary-foreground shadow-glow">
            {getInitials(student.name)}
          </span>
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-2xl font-semibold">{student.name}</h1>
              <Badge variant="outline" className={performance.badgeClass}>
                {performance.label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Student ID #{student.id} · {student.course}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" onClick={onEdit}>
                <Pencil className="size-4" />
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={onUpdateMarks}>
                <Gauge className="size-4" />
                Update marks
              </Button>
              <Button size="sm" variant="ghost" onClick={onDelete} className="text-destructive hover:text-destructive">
                <Trash2 className="size-4" />
                Delete
              </Button>
            </div>
          </div>
        </div>

        <dl className="relative mt-8 grid gap-4 sm:grid-cols-2">
          <DetailRow icon={<Hash className="size-4" />} label="Student ID" value={`#${student.id}`} />
          <DetailRow icon={<User className="size-4" />} label="Name" value={student.name} />
          <DetailRow icon={<User className="size-4" />} label="Age" value={`${student.age} years`} />
          <DetailRow
            icon={<GraduationCap className="size-4" />}
            label="Course"
            value={student.course}
          />
        </dl>
      </section>

      <section className="surface-panel flex flex-col items-center justify-center gap-5 rounded-2xl p-6">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Score visualization
        </p>
        <ScoreRing marks={student.marks} size={176} />
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Marks</span>
            <span className="numeric">{formatMarks(student.marks)} / 100</span>
          </div>
          <Progress value={student.marks} className="h-2" />
        </div>
        <p className="text-center text-sm text-muted-foreground">
          {performance.tier === "outstanding" && "Top-tier performance across the cohort."}
          {performance.tier === "strong" && "Consistently above the cohort benchmark."}
          {performance.tier === "steady" && "Passing, with clear room to improve."}
          {performance.tier === "at-risk" && "Below the pass mark — needs intervention."}
        </p>
      </section>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</dt>
        <dd className="truncate font-medium">{value}</dd>
      </div>
    </div>
  );
}
