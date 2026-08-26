import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  Plus,
  TrendingUp,
  Users,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ScoreBar } from "@/components/students/ScoreRing";
import { StatCard } from "@/components/students/StatCard";
import { StudentFormDialog } from "@/components/students/StudentFormDialog";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/common/StateBlocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/layouts/AppLayout";
import { getApiErrorMessage } from "@/services/api";
import { useStudentPool } from "@/hooks/use-students";
import { buildInsights, formatMarks, getInitials, getPerformance } from "@/utils/students";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — StudentOS" },
      {
        name: "description",
        content:
          "Live cohort analytics: totals, average marks, top performers, course spread and performance distribution.",
      },
      { property: "og:title", content: "Dashboard — StudentOS" },
      {
        property: "og:description",
        content: "A smarter way to manage students — live cohort analytics at a glance.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useStudentPool();
  const [addOpen, setAddOpen] = useState(false);

  const insights = useMemo(() => buildInsights(data ?? []), [data]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <section className="surface-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="pointer-events-none absolute inset-0 bg-gradient-hero opacity-80" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                Cohort overview
              </Badge>
              <h1 className="max-w-xl font-display text-3xl font-semibold sm:text-4xl">
                A smarter way to <span className="text-gradient-brand">manage students</span>
              </h1>
              <p className="max-w-lg text-sm text-muted-foreground">
                Every insight below is calculated live from your FastAPI roster — no duplicated data,
                no guesswork.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setAddOpen(true)} className="shadow-glow">
                <Plus className="size-4" />
                Add Student
              </Button>
              <Button variant="outline" asChild>
                <Link to="/students">
                  Manage roster
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={getApiErrorMessage(error)} onRetry={() => void refetch()} />
        ) : insights.total === 0 ? (
          <EmptyState
            title="No students yet"
            description="Add your first student and the dashboard will fill with live analytics."
            action={
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="size-4" />
                Add Student
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total students"
                value={insights.total}
                icon={Users}
                hint={`${insights.courseCount} active course${insights.courseCount === 1 ? "" : "s"}`}
              />
              <StatCard
                label="Average marks"
                value={formatMarks(insights.averageMarks)}
                icon={TrendingUp}
                accent="success"
                hint={`${formatMarks(insights.passRate)}% scoring 50 or above`}
              />
              <StatCard
                label="Top performer"
                value={
                  <span className="truncate text-2xl">
                    {insights.topPerformer?.name ?? "—"}
                  </span>
                }
                icon={Award}
                accent="warning"
                hint={
                  insights.topPerformer
                    ? `${formatMarks(insights.topPerformer.marks)} in ${insights.topPerformer.course}`
                    : undefined
                }
              />
              <StatCard
                label="Needs attention"
                value={insights.atRisk}
                icon={AlertTriangle}
                accent="destructive"
                hint="Students below the 50 pass mark"
              />
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              <PerformanceDistribution data={insights.distribution} />
              <CourseDistribution courses={insights.courses} />
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              <TopStudents students={insights.topStudents} />
              <PassRateGauge passRate={insights.passRate} average={insights.averageMarks} />
            </div>

            <CourseBreakdown courses={insights.courses} />
          </>
        )}
      </div>

      <StudentFormDialog open={addOpen} onOpenChange={setAddOpen} />
    </AppLayout>
  );
}

function PanelHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5 space-y-1">
      <h2 className="font-display text-base font-semibold">{title}</h2>
      {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

const chartTooltipStyle = {
  backgroundColor: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "0.75rem",
  color: "var(--popover-foreground)",
  fontSize: "0.8rem",
};

function PerformanceDistribution({ data }: { data: { band: string; count: number }[] }) {
  return (
    <div className="surface-panel rounded-2xl p-6 lg:col-span-2">
      <PanelHeader title="Performance distribution" subtitle="Students grouped by marks band" />
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="band"
              stroke="var(--muted-foreground)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
            <Bar dataKey="count" name="Students" radius={[8, 8, 4, 4]} fill="var(--chart-1)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function CourseDistribution({
  courses,
}: {
  courses: { name: string; count: number; average: number }[];
}) {
  const palette = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
  const top = courses.slice(0, 5);
  const rest = courses.slice(5).reduce((sum, course) => sum + course.count, 0);
  const data = rest > 0 ? [...top, { name: "Other", count: rest, average: 0 }] : top;

  return (
    <div className="surface-panel rounded-2xl p-6">
      <PanelHeader title="Course distribution" subtitle="Share of students per course" />
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={palette[index % palette.length]} stroke="var(--surface)" />
              ))}
            </Pie>
            <Tooltip contentStyle={chartTooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-4 space-y-2">
        {data.map((entry, index) => (
          <li key={entry.name} className="flex items-center gap-2 text-sm">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: palette[index % palette.length] }}
            />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{entry.name}</span>
            <span className="numeric font-medium">{entry.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TopStudents({ students }: { students: { id: number; name: string; course: string; marks: number }[] }) {
  return (
    <div className="surface-panel rounded-2xl p-6 lg:col-span-2">
      <PanelHeader title="Top students" subtitle="Highest marks across the roster" />
      <ul className="space-y-3">
        {students.map((student, index) => (
          <li key={student.id}>
            <Link
              to="/students/$studentId"
              params={{ studentId: String(student.id) }}
              className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/25 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft"
            >
              <span className="numeric w-5 text-xs text-muted-foreground">{index + 1}</span>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-brand text-xs font-semibold text-primary-foreground">
                {getInitials(student.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{student.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{student.course}</span>
              </span>
              <Badge variant="outline" className={getPerformance(student.marks).badgeClass}>
                {formatMarks(student.marks)}
              </Badge>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PassRateGauge({ passRate, average }: { passRate: number; average: number }) {
  const data = [{ name: "Pass rate", value: Math.round(passRate), fill: "var(--chart-2)" }];
  return (
    <div className="surface-panel flex flex-col rounded-2xl p-6">
      <PanelHeader title="Student overview" subtitle="Cohort health at a glance" />
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart data={data} innerRadius="70%" outerRadius="100%" startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" background cornerRadius={12} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <div className="-mt-24 mb-10 text-center">
        <p className="numeric text-2xl font-semibold">{formatMarks(passRate)}%</p>
        <p className="text-xs text-muted-foreground">pass rate</p>
      </div>
      <div className="mt-auto space-y-2">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Cohort average</p>
        <ScoreBar marks={average} className="w-full" />
      </div>
    </div>
  );
}

function CourseBreakdown({
  courses,
}: {
  courses: { name: string; count: number; average: number }[];
}) {
  return (
    <div className="surface-panel rounded-2xl p-6">
      <PanelHeader title="Course performance" subtitle="Average marks per course" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <div key={course.name} className="rounded-xl border border-border/60 bg-muted/25 p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-medium">
                <BookOpen className="size-4 text-primary" />
                <span className="truncate">{course.name}</span>
              </span>
              <span className="numeric text-xs text-muted-foreground">{course.count}</span>
            </div>
            <div className="mt-3">
              <ScoreBar marks={course.average} className="w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
