"use client";

import { Board, JobApplication } from "@/types";
import { useBoardStore } from "@/stores/use-board-store";
import React, { useEffect } from "react";
import BoardNavbar from "./board-navbar";
import KanbanView from "./kanban-view";
import ListView from "./list-view";
import JobDetailsModal from "./job-details-modal";
import ArchivedPanel from "./archived-panel";
import { useColumnVisibility } from "./hooks/use-column-visibility";
import { useCSVExport } from "./hooks/use-csv-export";

interface KanbanBoardProps {
  board: Board;
  userId: string;
}

export default function KanbanBoard({ board }: KanbanBoardProps) {
  const columns = useBoardStore((state) => state.columns);
  const setBoard = useBoardStore((state) => state.setBoard);
  const searchQuery = useBoardStore((state) => state.searchTerm);
  const setSearchQuery = useBoardStore((state) => state.setSearchTerm);
  const viewMode = useBoardStore((state) => state.viewMode);
  const setViewMode = useBoardStore((state) => state.setViewMode);
  const selectedJobForDetails = useBoardStore((state) => state.selectedJobForDetails);
  const isDetailsOpen = useBoardStore((state) => state.isDetailsOpen);
  const openDetails = useBoardStore((state) => state.openDetails);
  const closeDetails = useBoardStore((state) => state.closeDetails);

  // Seed Zustand store once when the board ID changes (not on every render).
  useEffect(() => {
    if (board) {
      setBoard(board);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board._id]);

  const sortedColumns = columns?.slice().sort((a, b) => a.order - b.order) || [];

  const {
    visibleColumnIds,
    handleToggleColumnVisibility,
    handleShowAllColumns,
  } = useColumnVisibility(sortedColumns);

  // Filter predicate
  function filterJob(job: JobApplication): boolean {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return Boolean(
      job.position.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      (job.location && job.location.toLowerCase().includes(q)) ||
      (job.tags && job.tags.some((t: string) => t.toLowerCase().includes(q)))
    );
  }

  const visibleColumns = sortedColumns.filter((col) =>
    visibleColumnIds.includes(col._id)
  );

  const allJobs = sortedColumns.flatMap((col) => col.jobApplications || []);
  const totalJobsCount = allJobs.length;

  const visibleJobs = visibleColumns.flatMap((col) => col.jobApplications || []);
  const filteredJobs = visibleJobs.filter(filterJob);
  const filteredJobsCount = filteredJobs.length;

  const { handleExportCSV } = useCSVExport(filteredJobs, sortedColumns);

  function handleResetSearch() {
    setSearchQuery("");
  }

  return (
    <div className="space-y-4">
      {/* NAVBAR */}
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

      {/* BOARD / LIST VIEW */}
      {viewMode === "board" ? (
        <KanbanView
          visibleColumns={visibleColumns}
          sortedColumns={sortedColumns}
          boardId={board._id}
          filterJob={filterJob}
        />
      ) : (
        <ListView
          filteredJobs={filteredJobs}
          sortedColumns={sortedColumns}
          onOpenDetails={openDetails}
        />
      )}

      {/* DETAILS DRAWER */}
      {isDetailsOpen && selectedJobForDetails && (
        <JobDetailsModal
          isOpen={isDetailsOpen}
          onClose={closeDetails}
          job={selectedJobForDetails}
          columns={sortedColumns}
        />
      )}

      {/* ARCHIVE PANEL */}
      <ArchivedPanel columns={sortedColumns} />
    </div>
  );
}
