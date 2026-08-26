import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScoreBar } from "@/components/students/ScoreRing";
import { useCreateStudent, useUpdateStudent } from "@/hooks/use-students";
import type { Student } from "@/services/students";
import { cn } from "@/lib/utils";

/** Mirrors the FastAPI pydantic validation exactly. */
const studentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name needs at least 2 characters")
    .max(50, "Name must be 50 characters or fewer"),
  age: z.coerce
    .number({ invalid_type_error: "Age is required" })
    .int("Age must be a whole number")
    .gt(0, "Age must be greater than 0")
    .lt(120, "Age must be less than 120"),
  course: z
    .string()
    .trim()
    .min(2, "Course needs at least 2 characters")
    .max(100, "Course must be 100 characters or fewer"),
  marks: z.coerce
    .number({ invalid_type_error: "Marks are required" })
    .min(0, "Marks cannot be below 0")
    .max(100, "Marks cannot exceed 100"),
});

type StudentFormValues = z.input<typeof studentSchema>;

interface StudentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student | null;
  onSaved?: (student: Student) => void;
}

export function StudentFormDialog({
  open,
  onOpenChange,
  student,
  onSaved,
}: StudentFormDialogProps) {
  const isEdit = Boolean(student);
  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  const isSubmitting = createStudent.isPending || updateStudent.isPending;

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    mode: "onBlur",
    defaultValues: { name: "", age: "" as unknown as number, course: "", marks: "" as unknown as number },
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      student
        ? { name: student.name, age: student.age, course: student.course, marks: student.marks }
        : { name: "", age: "" as unknown as number, course: "", marks: "" as unknown as number },
    );
  }, [open, student, form]);

  const marksPreview = Number(form.watch("marks"));

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = studentSchema.parse(values);
    try {
      const saved = student
        ? await updateStudent.mutateAsync({ id: student.id, payload })
        : await createStudent.mutateAsync(payload);
      onOpenChange(false);
      onSaved?.(saved);
    } catch {
      // Errors are surfaced through toasts in the mutation hooks.
    }
  });

  const fieldError = (name: keyof StudentFormValues) => form.formState.errors[name]?.message;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Sparkles className="size-4 text-primary" />
            {isEdit ? "Edit student record" : "Enroll a new student"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the full record. All four fields are saved together."
              : "Add a student to your roster. Only name, age, course and marks are tracked."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              placeholder="e.g. Ananya Sharma"
              autoComplete="off"
              aria-invalid={Boolean(fieldError("name"))}
              {...form.register("name")}
            />
            <FieldMessage message={fieldError("name")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number"
                min={1}
                max={119}
                placeholder="20"
                aria-invalid={Boolean(fieldError("age"))}
                {...form.register("age")}
              />
              <FieldMessage message={fieldError("age")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course">Course</Label>
              <Input
                id="course"
                placeholder="e.g. Computer Science"
                autoComplete="off"
                aria-invalid={Boolean(fieldError("course"))}
                {...form.register("course")}
              />
              <FieldMessage message={fieldError("course")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="marks">Marks (0-100)</Label>
            <Input
              id="marks"
              type="number"
              step="0.1"
              min={0}
              max={100}
              placeholder="82.5"
              aria-invalid={Boolean(fieldError("marks"))}
              {...form.register("marks")}
            />
            <FieldMessage message={fieldError("marks")} />
            {Number.isFinite(marksPreview) && marksPreview > 0 && (
              <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
                <p className="mb-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  Score preview
                </p>
                <ScoreBar marks={marksPreview} />
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className={cn(isSubmitting && "opacity-90")}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? "Save changes" : "Add student"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FieldMessage({ message }: { message?: string | undefined }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-destructive">{message}</p>;
}
