import { Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ALL_COURSES = "__all__";

export function StudentFilters({
  search,
  onSearchChange,
  course,
  onCourseChange,
  courses,
  onReset,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  course: string;
  onCourseChange: (value: string) => void;
  courses: string[];
  onReset: () => void;
}) {
  const hasFilters = Boolean(search || course);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search students by name"
          className="pl-9"
          aria-label="Search students by name"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <Select
        value={course || ALL_COURSES}
        onValueChange={(value) => onCourseChange(value === ALL_COURSES ? "" : value)}
      >
        <SelectTrigger className="w-full sm:w-56" aria-label="Filter by course">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <SelectValue placeholder="All courses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_COURSES}>All courses</SelectItem>
          {courses.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="ghost" onClick={onReset} className="shrink-0">
          Reset
        </Button>
      )}
    </div>
  );
}
