"use client";

import { Column, JobApplication } from "@/types";
import { useBoardStore } from "@/stores/use-board-store";
import { useState } from "react";

interface UseDragAndDropResult {
  activeId: string | null;
  handleDragStart: (event: { active: { id: unknown } }) => void;
  handleDragEnd: (event: { active: { id: unknown }; over: { id: unknown } | null }) => Promise<void>;
}

export function useDragAndDrop(
  sortedColumns: Column[],
  boardId: string
): UseDragAndDropResult {
  const [activeId, setActiveId] = useState<string | null>(null);
  const moveJob = useBoardStore((state) => state.moveJob);

  function handleDragStart(event: { active: { id: unknown } }) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: {
    active: { id: unknown };
    over: { id: unknown } | null;
  }) {
    const { active, over } = event;
    setActiveId(null);

    if (!over || !boardId) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    let draggedJob: JobApplication | null = null;
    let sourceColumn: Column | null = null;
    let sourceIndex = -1;

    for (const column of sortedColumns) {
      const jobs = column.jobApplications.sort((a, b) => a.order - b.order) || [];
      const jobIndex = jobs.findIndex((j) => j._id === activeId);
      if (jobIndex !== -1) {
        draggedJob = jobs[jobIndex];
        sourceColumn = column;
        sourceIndex = jobIndex;
        break;
      }
    }

    if (!draggedJob || !sourceColumn) return;

    const targetColumn = sortedColumns.find((col) => col._id === overId);
    const targetJob = sortedColumns
      .flatMap((col) => col.jobApplications || [])
      .find((job) => job._id === overId);

    let targetColumnId: string;
    let newOrder: number;

    if (targetColumn) {
      targetColumnId = targetColumn._id;
      const jobsInTarget = targetColumn.jobApplications
        .filter((j) => j._id !== activeId)
        .sort((a, b) => a.order - b.order) || [];
      newOrder = jobsInTarget.length;
    } else if (targetJob) {
      const targetJobColumn = sortedColumns.find((col) =>
        col.jobApplications.some((j) => j._id === targetJob._id)
      );
      targetColumnId = targetJob.columnId || targetJobColumn?._id || "";
      if (!targetColumnId) return;

      const targetColumnObj = sortedColumns.find((col) => col._id === targetColumnId);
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
          newOrder =
            sourceIndex < targetIndexInOriginal
              ? targetIndexInFiltered + 1
              : targetIndexInFiltered;
        } else {
          newOrder = targetIndexInFiltered;
        }
      } else {
        newOrder = allJobsInTargetFiltered.length;
      }
    } else {
      return;
    }

    if (!targetColumnId) return;

    const resolvedTargetCol = sortedColumns.find((c) => c._id === targetColumnId);
    await moveJob(activeId, targetColumnId, newOrder, resolvedTargetCol?.name);
  }

  return { activeId, handleDragStart, handleDragEnd };
}
