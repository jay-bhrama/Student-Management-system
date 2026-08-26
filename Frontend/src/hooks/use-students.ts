import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/services/api";
import {
  studentsService,
  type Student,
  type StudentPayload,
  type StudentQuery,
} from "@/services/students";

export const studentKeys = {
  all: ["students"] as const,
  list: (query: StudentQuery) => ["students", "list", query] as const,
  detail: (id: number) => ["students", "detail", id] as const,
  pool: ["students", "pool"] as const,
};

/** Paginated / filtered list straight from GET /students. */
export function useStudentList(query: StudentQuery) {
  return useQuery({
    queryKey: studentKeys.list(query),
    queryFn: () => studentsService.list(query),
    placeholderData: (previous) => previous,
  });
}

/**
 * A wider slice of students (max backend limit) used for dashboard analytics
 * and for building the course filter options.
 */
export function useStudentPool() {
  return useQuery({
    queryKey: studentKeys.pool,
    queryFn: () => studentsService.list({ skip: 0, limit: 100 }),
  });
}

export function useStudent(id: number) {
  return useQuery({
    queryKey: studentKeys.detail(id),
    queryFn: () => studentsService.get(id),
    enabled: Number.isFinite(id),
  });
}

function useInvalidateStudents() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: studentKeys.all });
}

export function useCreateStudent() {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: (payload: StudentPayload) => studentsService.create(payload),
    onSuccess: (student: Student) => {
      invalidate();
      toast.success("Student enrolled", { description: `${student.name} was added.` });
    },
    onError: (error) => toast.error("Could not add student", { description: getApiErrorMessage(error) }),
  });
}

export function useUpdateStudent() {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: StudentPayload }) =>
      studentsService.update(id, payload),
    onSuccess: (student: Student) => {
      invalidate();
      toast.success("Record updated", { description: `${student.name}'s profile is saved.` });
    },
    onError: (error) => toast.error("Update failed", { description: getApiErrorMessage(error) }),
  });
}

export function useUpdateMarks() {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: ({ id, marks }: { id: number; marks: number }) =>
      studentsService.updateMarks(id, marks),
    onSuccess: (student: Student) => {
      invalidate();
      toast.success("Marks updated", { description: `${student.name} now scores ${student.marks}.` });
    },
    onError: (error) => toast.error("Marks update failed", { description: getApiErrorMessage(error) }),
  });
}

export function useDeleteStudent() {
  const invalidate = useInvalidateStudents();
  return useMutation({
    // The backend answers 204 No Content — nothing to parse.
    mutationFn: (id: number) => studentsService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("Student removed");
    },
    onError: (error) => toast.error("Delete failed", { description: getApiErrorMessage(error) }),
  });
}
