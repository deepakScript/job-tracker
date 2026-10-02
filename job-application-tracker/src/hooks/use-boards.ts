"use client";

import { useEffect, useState } from "react";
import { Board, Column, JobApplication } from "@/types";
import { updateJobApplication } from "@/actions/job-applications";

/** Derive a status string from a column name */
function statusFromColumnName(columnName: string): string {
  const n = columnName.toLowerCase();
  if (n.includes("wish") || n.includes("saved"))   return "saved";
  if (n.includes("applied"))                        return "applied";
  if (n.includes("screen"))                         return "screen";
  if (n.includes("interview"))                      return "interviewing";
  if (n.includes("offer"))                          return "offer";
  if (n.includes("reject"))                         return "rejected";
  return "applied"; // fallback
}

export function useBoard(initialBoard?: Board | null) {
  const [board, setBoard] = useState<Board | null>(initialBoard || null);
  const [columns, setColumns] = useState<Column[]>(initialBoard?.columns || []);
  const [error, setError] = useState<string | null>(null);

  // Synchronize state when initialBoard prop changes
  const [prevInitialBoard, setPrevInitialBoard] = useState(initialBoard);
  if (initialBoard !== prevInitialBoard) {
    setPrevInitialBoard(initialBoard);
    setBoard(initialBoard || null);
    setColumns(initialBoard?.columns || []);
  }

  async function moveJob(
    jobApplicationId: string,
    newColumnId: string,
    newOrder: number,
    targetColumnName?: string
  ) {
    // Derive the new status from the target column name
    const newStatus = targetColumnName
      ? statusFromColumnName(targetColumnName)
      : undefined;

    setColumns((prev) => {
      const newColumns = prev.map((col) => ({
        ...col,
        jobApplications: [...col.jobApplications],
      }));

      // Find and remove job from the old column

      let jobToMove: JobApplication | null = null;
      let oldColumnId: string | null = null;

      for (const col of newColumns) {
        const jobIndex = col.jobApplications.findIndex(
          (j) => j._id === jobApplicationId
        );
        if (jobIndex !== -1 && jobIndex !== undefined) {
          jobToMove = col.jobApplications[jobIndex];
          oldColumnId = col._id;
          col.jobApplications = col.jobApplications.filter(
            (job) => job._id !== jobApplicationId
          );
          break;
        }
      }

      if (jobToMove && oldColumnId) {
        const targetColumnIndex = newColumns.findIndex(
          (col) => col._id === newColumnId
        );
        if (targetColumnIndex !== -1) {
          const targetColumn = newColumns[targetColumnIndex];
          const currentJobs = targetColumn.jobApplications || [];

          const updatedJobs = [...currentJobs];
          updatedJobs.splice(newOrder, 0, {
            ...jobToMove,
            columnId: newColumnId,
            order: newOrder * 100,
            ...(newStatus ? { status: newStatus } : {}),
          });

          const jobsWithUpdatedOrders = updatedJobs.map((job, idx) => ({
            ...job,
            order: idx * 100,
          }));

          newColumns[targetColumnIndex] = {
            ...targetColumn,
            jobApplications: jobsWithUpdatedOrders,
          };
        }
      }

      return newColumns;
    });

    try {
      await updateJobApplication(jobApplicationId, {
        columnId: newColumnId,
        order: newOrder,
        ...(newStatus ? { status: newStatus } : {}),
      });
    } catch (err) {
      console.error("Error", err);
      setError("Failed to move job");
    }
  }

  return { board, columns, error, moveJob };
}
