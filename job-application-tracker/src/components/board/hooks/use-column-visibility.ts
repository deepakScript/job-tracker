"use client";

import { Column, JobApplication } from "@/types";
import { useState, useEffect } from "react";

interface UseColumnVisibilityResult {
  visibleColumnIds: string[];
  handleToggleColumnVisibility: (columnId: string) => void;
  handleShowAllColumns: () => void;
}

export function useColumnVisibility(
  sortedColumns: Column[]
): UseColumnVisibilityResult {
  const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>([]);

  // Stable key so the effect only fires when columns are actually added/removed
  const columnIdsKey = sortedColumns.map((c) => c._id).join(",");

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

  return {
    visibleColumnIds,
    handleToggleColumnVisibility,
    handleShowAllColumns,
  };
}
