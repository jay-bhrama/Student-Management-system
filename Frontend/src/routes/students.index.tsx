import { createFileRoute } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { DeleteStudentDialog } from "@/components/students/DeleteStudentDialog";
import { MarksDialog } from "@/components/students/MarksDialog";
import { StudentFilters } from "@/components/students/StudentFilters";
import { StudentFormDialog } from "@/components/students/StudentFormDialog";
import { StudentPagination } from "@/components/students/StudentPagination";
import { StudentTable } from "@/components/students/StudentTable";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/common/StateBlocks";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useStudentList, useStudentPool } from "@/hooks/use-students";
import { AppLayout } from "@/layouts/AppLayout";
import { getApiErrorMessage } from "@/services/api";
import type { Student, StudentQuery } from "@/services/students";
import { PAGE_SIZE } from "@/utils/students";

export const Route = createFileRoute("/students/")({
  head: () => ({
    meta: [
      { title: "Students — StudentOS" },
      {
        name: "description",
        content:
          "Search, filter and paginate your student roster, update marks and manage records in one place.",
      },
      { property: "og:title", content: "Students — StudentOS" },
      {
        property: "og:description",
        content: "A modern roster: search, course filters, backend pagination and quick actions.",
      },
    ],
  }),
  component: StudentsPage,
});

function StudentsPage() {
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("");
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(search, 350);

  const [formOpen, setFormOpen] = useState(false);
  const [marksOpen, setMarksOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [active, setActive] = useState<Student | null>(null);

  const query = useMemo(() => {
    const next: StudentQuery = { skip: page * PAGE_SIZE, limit: PAGE_SIZE };
    if (debouncedSearch) next.search = debouncedSearch;
    if (course) next.course = course;
    return next;
  }, [debouncedSearch, course, page]);

  const { data, isLoading, isError, error, isFetching, refetch } = useStudentList(query);
  const pool = useStudentPool();

  const courses = useMemo(
    () => [...new Set((pool.data ?? []).map((student) => student.course))].sort(),
    [pool.data],
  );

  const students = data ?? [];
  const hasFilters = Boolean(debouncedSearch || course);

  const resetFilters = () => {
    setSearch("");
    setCourse("");
    setPage(0);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">Students</h1>
            <p className="text-sm text-muted-foreground">
              Search, filter and manage every record in your roster.
            </p>
          </div>
          <Button
            onClick={() => {
              setActive(null);
              setFormOpen(true);
            }}
            className="shadow-glow"
          >
            <Plus className="size-4" />
            Add Student
          </Button>
        </div>

        <div className="surface-panel rounded-2xl p-4 sm:p-5">
          <StudentFilters
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(0);
            }}
            course={course}
            onCourseChange={(value) => {
              setCourse(value);
              setPage(0);
            }}
            courses={courses}
            onReset={resetFilters}
          />
        </div>

        <div className="surface-panel overflow-hidden rounded-2xl">
          {isLoading ? (
            <TableSkeleton />
          ) : isError ? (
            <ErrorState
              className="border-0 bg-transparent"
              message={getApiErrorMessage(error)}
              onRetry={() => void refetch()}
            />
          ) : students.length === 0 ? (
            <EmptyState
              className="border-0"
              icon={<Users className="size-5" />}
              title={hasFilters ? "No matching students" : page > 0 ? "Nothing on this page" : "Your roster is empty"}
              description={
                hasFilters
                  ? "Try a different name or clear the course filter."
                  : page > 0
                    ? "Go back to the previous page to see records."
                    : "Add your first student to get started."
              }
              action={
                hasFilters ? (
                  <Button variant="outline" onClick={resetFilters}>
                    Clear filters
                  </Button>
                ) : page > 0 ? (
                  <Button variant="outline" onClick={() => setPage(page - 1)}>
                    Previous page
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      setActive(null);
                      setFormOpen(true);
                    }}
                  >
                    <Plus className="size-4" />
                    Add Student
                  </Button>
                )
              }
            />
          ) : (
            <>
              <StudentTable
                students={students}
                isRefreshing={isFetching}
                onEdit={(student) => {
                  setActive(student);
                  setFormOpen(true);
                }}
                onUpdateMarks={(student) => {
                  setActive(student);
                  setMarksOpen(true);
                }}
                onDelete={(student) => {
                  setActive(student);
                  setDeleteOpen(true);
                }}
              />
              <StudentPagination
                page={page}
                pageSize={PAGE_SIZE}
                rowsOnPage={students.length}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>

      <StudentFormDialog open={formOpen} onOpenChange={setFormOpen} student={active} />
      <MarksDialog open={marksOpen} onOpenChange={setMarksOpen} student={active} />
      <DeleteStudentDialog open={deleteOpen} onOpenChange={setDeleteOpen} student={active} />
    </AppLayout>
  );
}
