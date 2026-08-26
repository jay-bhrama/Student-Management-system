import type { Student } from "@/services/students";

export const MAX_MARKS = 100;
export const PAGE_SIZE = 10;

export type PerformanceTier = "outstanding" | "strong" | "steady" | "at-risk";

export interface PerformanceMeta {
  tier: PerformanceTier;
  label: string;
  /** Tailwind classes built from semantic tokens only. */
  badgeClass: string;
  barClass: string;
  textClass: string;
}

export function getPerformance(marks: number): PerformanceMeta {
  if (marks >= 85) {
    return {
      tier: "outstanding",
      label: "Outstanding",
      badgeClass: "bg-success/12 text-success border-success/25",
      barClass: "bg-success",
      textClass: "text-success",
    };
  }
  if (marks >= 70) {
    return {
      tier: "strong",
      label: "Strong",
      badgeClass: "bg-primary/12 text-primary border-primary/25",
      barClass: "bg-primary",
      textClass: "text-primary",
    };
  }
  if (marks >= 50) {
    return {
      tier: "steady",
      label: "Steady",
      badgeClass: "bg-warning/15 text-warning border-warning/30",
      barClass: "bg-warning",
      textClass: "text-warning",
    };
  }
  return {
    tier: "at-risk",
    label: "At risk",
    badgeClass: "bg-destructive/12 text-destructive border-destructive/25",
    barClass: "bg-destructive",
    textClass: "text-destructive",
  };
}

export function formatMarks(marks: number): string {
  return Number.isInteger(marks) ? String(marks) : marks.toFixed(1);
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export interface StudentInsights {
  total: number;
  averageMarks: number;
  topPerformer: Student | null;
  courseCount: number;
  courses: { name: string; count: number; average: number }[];
  distribution: { band: string; count: number }[];
  topStudents: Student[];
  atRisk: number;
  passRate: number;
}

const BANDS: { band: string; min: number; max: number }[] = [
  { band: "0-49", min: 0, max: 49.999 },
  { band: "50-59", min: 50, max: 59.999 },
  { band: "60-69", min: 60, max: 69.999 },
  { band: "70-79", min: 70, max: 79.999 },
  { band: "80-89", min: 80, max: 89.999 },
  { band: "90-100", min: 90, max: 100 },
];

/** All dashboard analytics are derived client-side from real API data. */
export function buildInsights(students: Student[]): StudentInsights {
  const total = students.length;
  const averageMarks = total
    ? students.reduce((sum, student) => sum + student.marks, 0) / total
    : 0;

  const sorted = [...students].sort((a, b) => b.marks - a.marks);
  const courseMap = new Map<string, Student[]>();
  for (const student of students) {
    const list = courseMap.get(student.course) ?? [];
    list.push(student);
    courseMap.set(student.course, list);
  }

  const courses = [...courseMap.entries()]
    .map(([name, list]) => ({
      name,
      count: list.length,
      average: list.reduce((sum, s) => sum + s.marks, 0) / list.length,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    total,
    averageMarks,
    topPerformer: sorted[0] ?? null,
    courseCount: courseMap.size,
    courses,
    distribution: BANDS.map(({ band, min, max }) => ({
      band,
      count: students.filter((s) => s.marks >= min && s.marks <= max).length,
    })),
    topStudents: sorted.slice(0, 5),
    atRisk: students.filter((s) => s.marks < 50).length,
    passRate: total ? (students.filter((s) => s.marks >= 50).length / total) * 100 : 0,
  };
}
