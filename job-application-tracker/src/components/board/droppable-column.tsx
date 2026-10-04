"use client";

import React from "react";
import { JobApplication, Column } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { Calendar } from "lucide-react";
import CreateJobApplicationDialog from "./create-job-dialog";
import SortableJobCard from "./sortable-job-card";
import { ColConfig } from "./column-config";

interface DroppableColumnProps {
  column: Column;
  config: ColConfig;
  boardId: string;
  sortedColumns: Column[];
  jobs?: JobApplication[];
}

export default function DroppableColumn({
  column,
  config,
  boardId,
  sortedColumns,
  jobs,
}: DroppableColumnProps) {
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
