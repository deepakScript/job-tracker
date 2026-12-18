import { Skeleton } from "@/components/ui/skeleton";

export function BoardSkeleton() {
  return (
    <div className="space-y-4">
      {/* Top Bar / Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-24" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="flex items-start gap-4 overflow-x-auto pb-4">
        {[1, 2, 3, 4].map((col) => (
          <div
            key={col}
            className="min-w-[300px] w-[300px] flex-shrink-0 rounded-lg border bg-card p-0 shadow-sm"
          >
            {/* Column Header */}
            <div className="flex items-center gap-2 p-3 border-b bg-muted/40 rounded-t-lg">
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="h-5 w-28" />
            </div>

            {/* Column Cards */}
            <div className="space-y-3 p-3 bg-muted/20 min-h-[420px]">
              <div className="rounded-lg border bg-card p-3 space-y-2 shadow-xs">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex gap-2 pt-1">
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </div>

              <div className="rounded-lg border bg-card p-3 space-y-2 shadow-xs">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
                <div className="flex gap-2 pt-1">
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              </div>

              <div className="rounded-lg border bg-card p-3 space-y-2 shadow-xs">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BoardSkeleton;
