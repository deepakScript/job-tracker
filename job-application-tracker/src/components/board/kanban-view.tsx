"use client";

import React from "react";
import { Column, JobApplication } from "@/types";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Calendar } from "lucide-react";
import DroppableColumn from "./droppable-column";
import JobApplicationCard from "./job-application-card";
import { COLUMN_CONFIG } from "./column-config";
import { useDragAndDrop } from "./hooks/use-drag-and-drop";

interface KanbanViewProps {
  visibleColumns: Column[];
  sortedColumns: Column[];
  boardId: string;
  filterJob: (job: JobApplication) => boolean;
}

export default function KanbanView({
  visibleColumns,
  sortedColumns,
  boardId,
  filterJob,
}: KanbanViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const { activeId, handleDragStart, handleDragEnd } = useDragAndDrop(
    sortedColumns,
    boardId
  );

  const activeJob = sortedColumns
    .flatMap((col) => col.jobApplications || [])
    .find((job) => job._id === activeId);

  return (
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
              boardId={boardId}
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
  );
}
