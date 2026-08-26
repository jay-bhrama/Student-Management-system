import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { DeleteStudentDialog } from "@/components/students/DeleteStudentDialog";
import { MarksDialog } from "@/components/students/MarksDialog";
import { StudentFormDialog } from "@/components/students/StudentFormDialog";
import { StudentProfile } from "@/components/students/StudentProfile";
import { ErrorState } from "@/components/common/StateBlocks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudent } from "@/hooks/use-students";
import { AppLayout } from "@/layouts/AppLayout";
import { getApiErrorMessage } from "@/services/api";

export const Route = createFileRoute("/students/$studentId")({
  head: () => ({
    meta: [
      { title: "Student profile — StudentOS" },
      {
        name: "description",
        content: "Full student profile with score visualization and quick record actions.",
      },
      { property: "og:title", content: "Student profile — StudentOS" },
      {
        property: "og:description",
        content: "ID, name, age, course and marks with a live performance indicator.",
      },
    ],
  }),
  component: StudentDetailPage,
});

function StudentDetailPage() {
  const { studentId } = Route.useParams();
  const navigate = useNavigate();
  const id = Number(studentId);
  const { data: student, isLoading, isError, error, refetch } = useStudent(id);

  const [formOpen, setFormOpen] = useState(false);
  const [marksOpen, setMarksOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <AppLayout>
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild className="-ml-2 text-muted-foreground">
          <Link to="/students">
            <ArrowLeft className="size-4" />
            Back to students
          </Link>
        </Button>

        {isLoading ? (
          <div className="grid gap-5 lg:grid-cols-3">
            <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        ) : isError || !student ? (
          <ErrorState
            message={getApiErrorMessage(error) || "This student could not be found."}
            onRetry={() => void refetch()}
          />
        ) : (
          <StudentProfile
            student={student}
            onEdit={() => setFormOpen(true)}
            onUpdateMarks={() => setMarksOpen(true)}
            onDelete={() => setDeleteOpen(true)}
          />
        )}
      </div>

      <StudentFormDialog open={formOpen} onOpenChange={setFormOpen} student={student ?? null} />
      <MarksDialog open={marksOpen} onOpenChange={setMarksOpen} student={student ?? null} />
      <DeleteStudentDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        student={student ?? null}
        onDeleted={() => void navigate({ to: "/students" })}
      />
    </AppLayout>
  );
}
