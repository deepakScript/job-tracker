"use client";

import React from "react";
import { Column } from "@/types";
import {
  Search,
  Download,
  LayoutGrid,
  List as ListIcon,
  X,
  Briefcase,
  Trophy,
  CheckCircle2,
  Calendar,
  Columns3,
  Archive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CreateJobApplicationDialog from "./create-job-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBoardStore } from "@/stores/use-board-store";

interface BoardNavbarProps {
  columns: Column[];
  boardId: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  visibleColumnIds: string[];
  onToggleColumnVisibility: (columnId: string) => void;
  onShowAllColumns: () => void;
  viewMode: "board" | "list";
  setViewMode: (v: "board" | "list") => void;
  totalJobsCount: number;
  filteredJobsCount: number;
  onResetSearch: () => void;
  onExportCSV: () => void;
}

export default function BoardNavbar({
  columns,
  boardId,
  searchQuery,
  setSearchQuery,
  visibleColumnIds,
  onToggleColumnVisibility,
  onShowAllColumns,
  viewMode,
  setViewMode,
  totalJobsCount,
  filteredJobsCount,
  onResetSearch,
  onExportCSV,
}: BoardNavbarProps) {
  const openArchivePanel = useBoardStore((state) => state.openArchivePanel);
  const archivedCount = useBoardStore((state) => state.archivedJobs.length);

  // Calculate quick metrics
  const offersCount = columns
    .filter((c) => c.name.toLowerCase().includes("offer"))
    .reduce((acc, c) => acc + (c.jobApplications?.length || 0), 0);

  const interviewingCount = columns
    .filter((c) => c.name.toLowerCase().includes("interview"))
    .reduce((acc, c) => acc + (c.jobApplications?.length || 0), 0);

  const appliedCount = columns
    .filter((c) => c.name.toLowerCase().includes("applied"))
    .reduce((acc, c) => acc + (c.jobApplications?.length || 0), 0);

  const defaultColumnId = columns[0]?._id || "";
  const allColumnsVisible = visibleColumnIds.length === columns.length;

  return (
    <div className="mb-6 space-y-4 rounded-xl border border-border bg-card/60 p-4 shadow-xs backdrop-blur-xs">
      {/* ROW 1: METRICS & TOP ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Quick Status Counters */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
            <Briefcase className="h-4 w-4" />
            <span>{totalJobsCount} Applications</span>
          </div>

          <div className="hidden items-center gap-1.5 rounded-lg border border-border/80 bg-background/50 px-2.5 py-1 text-xs text-muted-foreground sm:flex">
            <Calendar className="h-3.5 w-3.5 text-blue-500" />
            <span>Applied:</span>
            <strong className="text-foreground">{appliedCount}</strong>
          </div>

          <div className="hidden items-center gap-1.5 rounded-lg border border-border/80 bg-background/50 px-2.5 py-1 text-xs text-muted-foreground sm:flex">
            <CheckCircle2 className="h-3.5 w-3.5 text-purple-500" />
            <span>Interviewing:</span>
            <strong className="text-foreground">{interviewingCount}</strong>
          </div>

          {offersCount > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-in fade-in">
              <Trophy className="h-3.5 w-3.5 text-emerald-500" />
              <span>{offersCount} Offer{offersCount > 1 ? "s" : ""}!</span>
            </div>
          )}
        </div>

        {/* Right: View Switcher, Export, and Add Application */}
        <div className="flex items-center gap-2">
          {/* Board vs List Toggle */}
          <div className="flex items-center rounded-lg border border-border bg-background/60 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("board")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                viewMode === "board"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Kanban Board View"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                viewMode === "list"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="List View"
            >
              <ListIcon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">List</span>
            </button>
          </div>

          {/* Export to CSV */}
          <Button
            variant="outline"
            size="sm"
            onClick={onExportCSV}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            title="Export applications to CSV"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>

          {/* Archive Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={openArchivePanel}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground relative"
            title="View archived jobs"
          >
            <Archive className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Archive</span>
            {archivedCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] text-[10px] font-bold flex items-center justify-center rounded-full bg-amber-500 text-white px-1">
                {archivedCount > 99 ? "99+" : archivedCount}
              </span>
            )}
          </Button>

          {/* Add Job Application Button */}
          {defaultColumnId && (
            <div className="[&_button]:mb-0 [&_button]:w-auto [&_button]:border-solid [&_button]:bg-primary [&_button]:text-white [&_button]:hover:bg-primary/90 [&_button]:h-8 [&_button]:text-xs [&_button]:font-medium [&_button]:shadow-xs">
              <CreateJobApplicationDialog
                columnId={defaultColumnId}
                boardId={boardId}
              />
            </div>
          )}
        </div>
      </div>

      {/* ROW 2: SEARCH & VISIBLE COLUMNS TOGGLE */}
      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border/60">
        {/* Search Input */}
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search position, company, tags..."
            className="h-8 pl-8 pr-8 text-xs bg-background/70"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={onResetSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              title="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* VISIBLE COLUMNS SELECTOR DROPDOWN */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={`h-8 gap-1.5 text-xs ${
                !allColumnsVisible
                  ? "border-primary text-primary font-medium"
                  : "text-muted-foreground"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>Columns</span>
              <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.2 text-[10px] font-semibold text-foreground">
                {visibleColumnIds.length}/{columns.length}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownMenuLabel className="p-0 text-xs font-semibold">
                Visible Columns
              </DropdownMenuLabel>
              {!allColumnsVisible && (
                <button
                  type="button"
                  onClick={onShowAllColumns}
                  className="text-[11px] text-primary hover:underline font-medium"
                >
                  Show all
                </button>
              )}
            </div>
            <DropdownMenuSeparator />

            {columns.map((col) => {
              const isChecked = visibleColumnIds.includes(col._id);
              return (
                <DropdownMenuCheckboxItem
                  key={col._id}
                  checked={isChecked}
                  onSelect={(e) => {
                    e.preventDefault();
                    onToggleColumnVisibility(col._id);
                  }}
                  className="text-xs cursor-pointer"
                >
                  <span className="flex flex-1 items-center justify-between">
                    <span>{col.name}</span>
                    <span className="text-[10px] text-muted-foreground font-normal">
                      {col.jobApplications.length}
                    </span>
                  </span>
                </DropdownMenuCheckboxItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Search match counter if searching */}
        {searchQuery.trim() !== "" && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>
              Showing {filteredJobsCount} of {totalJobsCount} jobs
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetSearch}
              className="h-6 px-1.5 text-xs text-destructive hover:text-destructive"
            >
              Clear
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
