"use client";

import { Board, Column, JobApplication } from "@/types";
import {
  Award,
  Calendar,
  CheckCircle2,
  Mic,
  XCircle,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CreateJobApplicationDialog from "./create-job-dialog";
import JobApplicationCard from "./job-application-card";
import JobDetailsModal from "./job-details-modal";
import BoardNavbar from "./board-navbar";
import { useBoardStore } from "@/stores/use-board-store";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import React, { useState, useEffect } from "react";

interface KanbanBoardProps {
  board: Board;
  userId: string;
}

interface ColConfig {
  color: string;
  icon: React.ReactNode;
}

const COLUMN_CONFIG: Array<ColConfig> = [
  {
    color: "bg-cyan-500",
    icon: <Calendar className="h-4 w-4" />,
  },
  {
    color: "bg-purple-500",
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  {
    color: "bg-green-500",
    icon: <Mic className="h-4 w-4" />,
  },
  {
    color: "bg-yellow-500",
    icon: <Award className="h-4 w-4" />,
  },
  {
    color: "bg-red-500",
    icon: <XCircle className="h-4 w-4" />,
  },
];

function DroppableColumn({
  column,
  config,
  boardId,
  sortedColumns,
  jobs,
}: {
  column: Column;
  config: ColConfig;
  boardId: string;
  sortedColumns: Column[];
  jobs?: JobApplication[];
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column._id,
    data: {
      type: "column",
      columnId: column._id,
    },
  });

  const sortedJobs =
    jobs !== undefined
      ? jobs
      : column.jobApplications?.sort((a, b) => a.order - b.order) || [];

  return (
    <Card className="min-w-[300px] flex-shrink-0 shadow-md p-0 flex flex-col">
      <CardHeader
        className={`${config.color} text-white rounded-t-lg pb-3 pt-3`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {config.icon}
            <CardTitle className="text-white text-base font-semibold">
              {column.name} ({sortedJobs.length})
            </CardTitle>
          </div>
        </div>
      </CardHeader>

      <CardContent
        ref={setNodeRef}
        className={`space-y-2 pt-4 bg-muted/30 rounded-b-lg overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
          isOver ? "ring-2 ring-primary" : ""
        }`}
        style={{ minHeight: "30.5rem", maxHeight: "22.5rem" }}
      >
        <SortableContext
          items={sortedJobs.map((job) => job._id)}
          strategy={verticalListSortingStrategy}
        >
          {sortedJobs.map((job, key) => (
            <SortableJobCard
              key={key}
              job={{ ...job, columnId: job.columnId || column._id }}
              columns={sortedColumns}
            />
          ))}
        </SortableContext>

        <CreateJobApplicationDialog columnId={column._id} boardId={boardId} />
      </CardContent>
    </Card>
  );
}

function SortableJobCard({
  job,
  columns,
}: {
  job: JobApplication;
  columns: Column[];
}) {
  const {
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
    setNodeRef,
  } = useSortable({
    id: job._id,
    data: {
      type: "job",
      job,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <JobApplicationCard
        job={job}
        columns={columns}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

export default function KanbanBoard({ board }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const columns = useBoardStore((state) => state.columns);
  const setBoard = useBoardStore((state) => state.setBoard);
  const moveJob = useBoardStore((state) => state.moveJob);
  const searchQuery = useBoardStore((state) => state.searchTerm);
  const setSearchQuery = useBoardStore((state) => state.setSearchTerm);
  const viewMode = useBoardStore((state) => state.viewMode);
  const setViewMode = useBoardStore((state) => state.setViewMode);
  const selectedJobForDetails = useBoardStore((state) => state.selectedJobForDetails);
  const isDetailsOpen = useBoardStore((state) => state.isDetailsOpen);
  const openDetails = useBoardStore((state) => state.openDetails);
  const closeDetails = useBoardStore((state) => state.closeDetails);

  // Seed Zustand store once when the board ID changes (not on every render).
  // Using board._id as a stable primitive dep avoids re-running when the parent
  // passes a new object reference with the same data.
  useEffect(() => {
    if (board) {
      setBoard(board);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board._id]);

  const sortedColumns = columns?.slice().sort((a, b) => a.order - b.order) || [];

  // Stable string key so the effect only fires when columns are actually added/removed.
  const columnIdsKey = sortedColumns.map((c) => c._id).join(",");

  // Visible columns state
  const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>([]);

  // Initialize visibleColumnIds with all columns
  useEffect(() => {
    if (sortedColumns.length > 0) {
      setVisibleColumnIds((prev) => {
        if (prev.length === 0) {
          return sortedColumns.map((c) => c._id);
        }
        const validExisting = prev.filter((id) =>
          sortedColumns.some((c) => c._id === id)
        );
        return validExisting.length > 0
          ? validExisting
          : sortedColumns.map((c) => c._id);
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columnIdsKey]);

  function handleToggleColumnVisibility(columnId: string) {
    setVisibleColumnIds((prev) => {
      if (prev.includes(columnId)) {
        if (prev.length <= 1) return prev; // Keep at least one column visible
        return prev.filter((id) => id !== columnId);
      } else {
        return [...prev, columnId];
      }
    });
  }

  function handleShowAllColumns() {
    setVisibleColumnIds(sortedColumns.map((c) => c._id));
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  async function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    setActiveId(null);

    if (!over || !board._id) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    let draggedJob: JobApplication | null = null;
    let sourceColumn: Column | null = null;
    let sourceIndex = -1;

    for (const column of sortedColumns) {
      const jobs =
        column.jobApplications.sort((a, b) => a.order - b.order) || [];
      const jobIndex = jobs.findIndex((j) => j._id === activeId);
      if (jobIndex !== -1) {
        draggedJob = jobs[jobIndex];
        sourceColumn = column;
        sourceIndex = jobIndex;
        break;
      }
    }

    if (!draggedJob || !sourceColumn) return;

    // Check if dropped in a column or another job
    const targetColumn = sortedColumns.find((col) => col._id === overId);
    const targetJob = sortedColumns
      .flatMap((col) => col.jobApplications || [])
      .find((job) => job._id === overId);

    let targetColumnId: string;
    let newOrder: number;

    if (targetColumn) {
      targetColumnId = targetColumn._id;
      const jobsInTarget =
        targetColumn.jobApplications
          .filter((j) => j._id !== activeId)
          .sort((a, b) => a.order - b.order) || [];
      newOrder = jobsInTarget.length;
    } else if (targetJob) {
      const targetJobColumn = sortedColumns.find((col) =>
        col.jobApplications.some((j) => j._id === targetJob._id)
      );
      targetColumnId = targetJob.columnId || targetJobColumn?._id || "";
      if (!targetColumnId) return;

      const targetColumnObj = sortedColumns.find(
        (col) => col._id === targetColumnId
      );

      if (!targetColumnObj) return;

      const allJobsInTargetOriginal =
        targetColumnObj.jobApplications.sort((a, b) => a.order - b.order) || [];

      const allJobsInTargetFiltered =
        allJobsInTargetOriginal.filter((j) => j._id !== activeId) || [];

      const targetIndexInOriginal = allJobsInTargetOriginal.findIndex(
        (j) => j._id === overId
      );

      const targetIndexInFiltered = allJobsInTargetFiltered.findIndex(
        (j) => j._id === overId
      );

      if (targetIndexInFiltered !== -1) {
        if (sourceColumn._id === targetColumnId) {
          if (sourceIndex < targetIndexInOriginal) {
            newOrder = targetIndexInFiltered + 1;
          } else {
            newOrder = targetIndexInFiltered;
          }
        } else {
          newOrder = targetIndexInFiltered;
        }
      } else {
        newOrder = allJobsInTargetFiltered.length;
      }
    } else {
      return;
    }

    if (!targetColumnId) {
      return;
    }

    const resolvedTargetCol = sortedColumns.find((c) => c._id === targetColumnId);
    await moveJob(activeId, targetColumnId, newOrder, resolvedTargetCol?.name);
  }

  // Filter job by search query
  const filterJob = (job: JobApplication) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      job.position.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      (job.location && job.location.toLowerCase().includes(q)) ||
      (job.tags && job.tags.some((t) => t.toLowerCase().includes(q)))
    );
  };

  // Visible columns
  const visibleColumns = sortedColumns.filter((col) =>
    visibleColumnIds.includes(col._id)
  );

  // Compute all jobs & filtered counts
  const allJobs = sortedColumns.flatMap((col) => col.jobApplications || []);
  const totalJobsCount = allJobs.length;

  const visibleJobs = visibleColumns.flatMap((col) => col.jobApplications || []);
  const filteredJobs = visibleJobs.filter(filterJob);
  const filteredJobsCount = filteredJobs.length;

  // Export CSV handler
  function handleExportCSV() {
    const headers = [
      "Company",
      "Position",
      "Stage",
      "Location",
      "Salary",
      "Job URL",
      "Tags",
      "Notes",
    ];

    const rows = filteredJobs.map((j) => {
      const colName =
        sortedColumns.find((c) => c._id === j.columnId)?.name ||
        j.status ||
        "";
      return [
        `"${(j.company || "").replace(/"/g, '""')}"`,
        `"${(j.position || "").replace(/"/g, '""')}"`,
        `"${colName.replace(/"/g, '""')}"`,
        `"${(j.location || "").replace(/"/g, '""')}"`,
        `"${(j.salary || "").replace(/"/g, '""')}"`,
        `"${(j.jobUrl || "").replace(/"/g, '""')}"`,
        `"${(j.tags?.join(", ") || "").replace(/"/g, '""')}"`,
        `"${(j.notes || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `job-applications-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleResetSearch() {
    setSearchQuery("");
  }

  const activeJob = sortedColumns
    .flatMap((col) => col.jobApplications || [])
    .find((job) => job._id === activeId);

  return (
    <div className="space-y-4">
      {/* NAVBAR ABOVE KANBAN BOARD */}
      <BoardNavbar
        columns={sortedColumns}
        boardId={board._id}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        visibleColumnIds={visibleColumnIds}
        onToggleColumnVisibility={handleToggleColumnVisibility}
        onShowAllColumns={handleShowAllColumns}
        viewMode={viewMode}
        setViewMode={setViewMode}
        totalJobsCount={totalJobsCount}
        filteredJobsCount={filteredJobsCount}
        onResetSearch={handleResetSearch}
        onExportCSV={handleExportCSV}
      />

      {/* BOARD VIEW */}
      {viewMode === "board" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex items-start gap-4 overflow-x-auto pb-4 kanban-scroll">
            {visibleColumns.map((col) => {
              const originalIndex = sortedColumns.findIndex(
                (c) => c._id === col._id
              );
              const config =
                COLUMN_CONFIG[originalIndex % COLUMN_CONFIG.length] || {
                  color: "bg-gray-500",
                  icon: <Calendar className="h-4 w-4" />,
                };

              const columnJobs = col.jobApplications
                .filter(filterJob)
                .sort((a, b) => a.order - b.order);

              return (
                <DroppableColumn
                  key={col._id}
                  column={col}
                  config={config}
                  boardId={board._id}
                  sortedColumns={sortedColumns}
                  jobs={columnJobs}
                />
              );
            })}
          </div>

          <DragOverlay>
            {activeJob ? (
              <div className="opacity-50">
                <JobApplicationCard job={activeJob} columns={sortedColumns} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        /* LIST / TABLE VIEW */
        <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Role & Company</th>
                  <th className="px-6 py-3">Stage</th>
                  <th className="px-6 py-3">Location</th>
                  <th className="px-6 py-3">Salary</th>
                  <th className="px-6 py-3">Tags</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredJobsCount === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-muted-foreground"
                    >
                      No job applications match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map((job) => {
                    const col = sortedColumns.find(
                      (c) => c._id === job.columnId
                    );
                    return (
                      <tr
                        key={job._id}
                        onClick={() => openDetails(job)}
                        className="cursor-pointer hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-foreground">
                            {job.position}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {job.company}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            {col?.name || job.status || "Applied"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-muted-foreground">
                          {job.location || "—"}
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-foreground">
                          {job.salary || "—"}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {job.tags && job.tags.length > 0 ? (
                              job.tags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground"
                                >
                                  {tag}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 gap-1 text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDetails(job);
                            }}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Details</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-over Right Drawer Modal */}
      {isDetailsOpen && selectedJobForDetails && (
        <JobDetailsModal
          isOpen={isDetailsOpen}
          onClose={closeDetails}
          job={selectedJobForDetails}
          columns={sortedColumns}
        />
      )}
    </div>
  );
}
