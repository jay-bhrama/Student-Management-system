import { Loader2, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteStudent } from "@/hooks/use-students";
import type { Student } from "@/services/students";

/** Confirmation gate before DELETE /students/{id} (backend answers 204). */
export function DeleteStudentDialog({
  open,
  onOpenChange,
  student,
  onDeleted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  onDeleted?: () => void;
}) {
  const deleteStudent = useDeleteStudent();

  const handleConfirm = async () => {
    if (!student) return;
    try {
      await deleteStudent.mutateAsync(student.id);
      onOpenChange(false);
      onDeleted?.();
    } catch {
      // Toast handled in hook.
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 font-display">
            <span className="grid size-9 place-items-center rounded-xl bg-destructive/12 text-destructive">
              <Trash2 className="size-4" />
            </span>
            Delete this student?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {student
              ? `${student.name} (ID ${student.id}) will be permanently removed from the roster. This cannot be undone.`
              : "This record will be permanently removed."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteStudent.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              void handleConfirm();
            }}
            disabled={deleteStudent.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleteStudent.isPending && <Loader2 className="size-4 animate-spin" />}
            Delete student
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
