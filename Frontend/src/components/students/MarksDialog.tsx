import { ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { ScoreRing } from "@/components/students/ScoreRing";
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
import { Slider } from "@/components/ui/slider";
import { useUpdateMarks } from "@/hooks/use-students";
import type { Student } from "@/services/students";
import { formatMarks, getPerformance } from "@/utils/students";

/** Quick marks update via PATCH /students/{id}/marks (0-100). */
export function MarksDialog({
  open,
  onOpenChange,
  student,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
}) {
  const [marks, setMarks] = useState(0);
  const updateMarks = useUpdateMarks();

  useEffect(() => {
    if (open && student) setMarks(student.marks);
  }, [open, student]);

  if (!student) return null;

  const invalid = !Number.isFinite(marks) || marks < 0 || marks > 100;
  const delta = marks - student.marks;

  const handleSave = async () => {
    if (invalid) return;
    try {
      await updateMarks.mutateAsync({ id: student.id, marks: Number(marks.toFixed(1)) });
      onOpenChange(false);
    } catch {
      // Toast handled in hook.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Update marks</DialogTitle>
          <DialogDescription>
            Adjust the score for {student.name}. Accepted range is 0 to 100.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-center gap-5">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Current</p>
            <p className="numeric mt-1 text-2xl font-semibold text-muted-foreground">
              {formatMarks(student.marks)}
            </p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground" />
          <ScoreRing marks={invalid ? 0 : marks} size={124} strokeWidth={10} />
        </div>

        <div className="space-y-4">
          <Slider
            value={[invalid ? 0 : marks]}
            min={0}
            max={100}
            step={0.5}
            onValueChange={([value]) => setMarks(value ?? 0)}
            aria-label="New marks"
          />
          <div className="space-y-2">
            <Label htmlFor="new-marks">New marks</Label>
            <Input
              id="new-marks"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={Number.isFinite(marks) ? marks : ""}
              onChange={(event) => setMarks(Number(event.target.value))}
              aria-invalid={invalid}
            />
            {invalid ? (
              <p className="text-xs font-medium text-destructive">Marks must be between 0 and 100.</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                {delta === 0
                  ? "No change yet."
                  : `${delta > 0 ? "+" : ""}${formatMarks(delta)} points — now ${getPerformance(marks).label.toLowerCase()}.`}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={updateMarks.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={invalid || updateMarks.isPending}>
            {updateMarks.isPending && <Loader2 className="size-4 animate-spin" />}
            Save marks
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
