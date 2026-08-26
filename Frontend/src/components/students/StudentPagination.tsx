import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Backend pagination via skip/limit. GET /students returns only the page rows
 * (no total count), so "next" is enabled when a full page came back.
 */
export function StudentPagination({
  page,
  pageSize,
  rowsOnPage,
  onPageChange,
}: {
  page: number;
  pageSize: number;
  rowsOnPage: number;
  onPageChange: (page: number) => void;
}) {
  const from = rowsOnPage === 0 ? 0 : page * pageSize + 1;
  const to = page * pageSize + rowsOnPage;
  const hasNext = rowsOnPage === pageSize;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border/70 px-4 py-3 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Showing <span className="numeric font-medium text-foreground">{from}</span>–
        <span className="numeric font-medium text-foreground">{to}</span> · page{" "}
        <span className="numeric font-medium text-foreground">{page + 1}</span>
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
