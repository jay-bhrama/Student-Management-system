import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Eye, Gauge, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { ScoreBar } from "@/components/students/ScoreRing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Student } from "@/services/students";
import { getInitials, getPerformance } from "@/utils/students";
import { cn } from "@/lib/utils";

type SortKey = "id" | "name" | "age" | "course" | "marks";
type SortDir = "asc" | "desc";

interface StudentTableProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onUpdateMarks: (student: Student) => void;
  onDelete: (student: Student) => void;
  isRefreshing?: boolean;
}

export function StudentTable({
  students,
  onEdit,
  onUpdateMarks,
  onDelete,
  isRefreshing = false,
}: StudentTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const sorted = useMemo(() => {
    const rows = [...students];
    rows.sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      const result =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right));
      return sortDir === "asc" ? result : -result;
    });
    return rows;
  }, [students, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir(key === "marks" ? "desc" : "asc");
  };

  return (
    <div className={cn("transition-opacity", isRefreshing && "opacity-60")}>
      {/* Desktop / tablet: data table */}
      <div className="hidden md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border/70 bg-muted/40 text-left">
              <SortHeader label="ID" active={sortKey === "id"} dir={sortDir} onClick={() => toggleSort("id")} className="w-20" />
              <SortHeader label="Student" active={sortKey === "name"} dir={sortDir} onClick={() => toggleSort("name")} />
              <SortHeader label="Course" active={sortKey === "course"} dir={sortDir} onClick={() => toggleSort("course")} />
              <SortHeader label="Age" active={sortKey === "age"} dir={sortDir} onClick={() => toggleSort("age")} className="w-20" />
              <SortHeader label="Marks" active={sortKey === "marks"} dir={sortDir} onClick={() => toggleSort("marks")} className="w-48" />
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Performance
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((student) => {
              const performance = getPerformance(student.marks);
              return (
                <tr
                  key={student.id}
                  className="group border-b border-border/50 transition-colors last:border-0 hover:bg-muted/40"
                >
                  <td className="numeric px-4 py-3 text-muted-foreground">#{student.id}</td>
                  <td className="px-4 py-3">
                    <Link
                      to="/students/$studentId"
                      params={{ studentId: String(student.id) }}
                      className="flex items-center gap-3"
                    >
                      <span className="grid size-9 place-items-center rounded-full bg-gradient-brand text-xs font-semibold text-primary-foreground">
                        {getInitials(student.name)}
                      </span>
                      <span className="font-medium underline-offset-4 group-hover:underline">
                        {student.name}
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{student.course}</td>
                  <td className="numeric px-4 py-3 text-muted-foreground">{student.age}</td>
                  <td className="px-4 py-3">
                    <ScoreBar marks={student.marks} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={performance.badgeClass}>
                      {performance.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RowActions
                      student={student}
                      onEdit={onEdit}
                      onUpdateMarks={onUpdateMarks}
                      onDelete={onDelete}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: card list */}
      <div className="divide-y divide-border/60 md:hidden">
        {sorted.map((student) => {
          const performance = getPerformance(student.marks);
          return (
            <div key={student.id} className="flex items-start gap-3 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-brand text-xs font-semibold text-primary-foreground">
                {getInitials(student.name)}
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to="/students/$studentId"
                      params={{ studentId: String(student.id) }}
                      className="block truncate font-medium"
                    >
                      {student.name}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      #{student.id} · {student.course} · age {student.age}
                    </p>
                  </div>
                  <RowActions
                    student={student}
                    onEdit={onEdit}
                    onUpdateMarks={onUpdateMarks}
                    onDelete={onDelete}
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <ScoreBar marks={student.marks} />
                  <Badge variant="outline" className={performance.badgeClass}>
                    {performance.label}
                  </Badge>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SortHeader({
  label,
  active,
  dir,
  onClick,
  className,
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  className?: string;
}) {
  return (
    <th className={cn("px-4 py-3", className)}>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex items-center gap-1 text-xs font-medium uppercase tracking-[0.12em] transition-colors hover:text-foreground",
          active ? "text-foreground" : "text-muted-foreground",
        )}
        aria-label={`Sort by ${label}`}
      >
        {label}
        {active &&
          (dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
      </button>
    </th>
  );
}

function RowActions({
  student,
  onEdit,
  onUpdateMarks,
  onDelete,
}: {
  student: Student;
  onEdit: (student: Student) => void;
  onUpdateMarks: (student: Student) => void;
  onDelete: (student: Student) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Actions for ${student.name}`}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem asChild>
          <Link to="/students/$studentId" params={{ studentId: String(student.id) }}>
            <Eye className="size-4" />
            View details
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(student)}>
          <Pencil className="size-4" />
          Edit record
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onUpdateMarks(student)}>
          <Gauge className="size-4" />
          Update marks
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(student)}>
          <Trash2 className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
