"use client";

import React, { useState } from "react";
import { JobApplication, Column } from "@/types";
import { useBoardStore } from "@/stores/use-board-store";
import {
  unarchiveJobApplication,
  deleteJobApplication,
} from "@/actions/job-applications";
import {
  X,
  Archive,
  RotateCcw,
  Trash2,
  Briefcase,
  MapPin,
  DollarSign,
  Tag,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ArchivedPanelProps {
  columns: Column[];
}

export default function ArchivedPanel({ columns }: ArchivedPanelProps) {
  const archivedJobs = useBoardStore((state) => state.archivedJobs);
  const isOpen = useBoardStore((state) => state.isArchivePanelOpen);
  const closeArchivePanel = useBoardStore((state) => state.closeArchivePanel);
  const unarchiveJobInStore = useBoardStore((state) => state.unarchiveJob);
  const removeJobFromStore = useBoardStore((state) => state.removeJob);

  const [unarchivingId, setUnarchivingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedColumnId, setSelectedColumnId] = useState<string>(
    columns[0]?._id || ""
  );
  const [dropdownJobId, setDropdownJobId] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleUnarchive(job: JobApplication) {
    const targetCol = selectedColumnId || columns[0]?._id;
    if (!targetCol) return;
    setUnarchivingId(job._id);
    try {
      unarchiveJobInStore(job._id, targetCol);
      await unarchiveJobApplication(job._id);
    } catch (err) {
      console.error("Failed to unarchive:", err);
    } finally {
      setUnarchivingId(null);
    }
  }

  async function handleDelete(jobId: string) {
    setDeletingId(jobId);
    try {
      removeJobFromStore(jobId);
      // remove from archived list too — the store's removeJob will handle it
      await deleteJobApplication(jobId);
    } catch (err) {
      console.error("Failed to delete:", err);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] transition-opacity"
        onClick={closeArchivePanel}
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md flex flex-col bg-background border-l border-border shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-background">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Archived Jobs</h2>
              <p className="text-xs text-muted-foreground">
                {archivedJobs.length} job{archivedJobs.length !== 1 ? "s" : ""} archived
              </p>
            </div>
          </div>
          <button
            onClick={closeArchivePanel}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
            title="Close archive"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Restore-to column picker */}
        {columns.length > 0 && (
          <div className="px-6 py-3 border-b border-border/60 bg-muted/20">
            <p className="text-xs font-medium text-muted-foreground mb-1.5">
              Restore jobs to column:
            </p>
            <div className="relative">
              <select
                value={selectedColumnId}
                onChange={(e) => setSelectedColumnId(e.target.value)}
                className="w-full text-xs h-8 pl-3 pr-8 rounded-md border border-border bg-background text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {columns.map((col) => (
                  <option key={col._id} value={col._id}>
                    {col.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        )}

        {/* Job list */}
        <div className="flex-1 overflow-y-auto divide-y divide-border/60">
          {archivedJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center border border-border">
                <Archive className="w-7 h-7 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">
                  No archived jobs
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  When you archive a job from the board, it will appear here.
                </p>
              </div>
            </div>
          ) : (
            archivedJobs.map((job) => (
              <div
                key={job._id}
                className="px-6 py-4 hover:bg-muted/30 transition-colors group"
              >
                {/* Job header */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-950/60 text-sky-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {job.position}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {job.company}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleUnarchive(job)}
                      disabled={unarchivingId === job._id}
                      className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                      title="Restore to board"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${unarchivingId === job._id ? "animate-spin" : ""}`} />
                      {unarchivingId === job._id ? "Restoring..." : "Unarchive"}
                    </button>
                    <button
                      onClick={() => handleDelete(job._id)}
                      disabled={deletingId === job._id}
                      className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
                      title="Delete permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Meta row */}
                <div className="flex flex-wrap gap-x-3 gap-y-1 ml-10 text-xs text-muted-foreground">
                  {job.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                  )}
                  {job.salary && (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <DollarSign className="w-3 h-3" />
                      {job.salary}
                    </span>
                  )}
                  {job.archivedAt && (
                    <span className="text-[11px] text-muted-foreground/70">
                      Archived {new Date(job.archivedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  )}
                </div>

                {/* Tags */}
                {job.tags && job.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2 ml-10">
                    {job.tags.slice(0, 4).map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 text-[10px] rounded-full bg-secondary text-secondary-foreground font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                    {job.tags.length > 4 && (
                      <span className="text-[10px] text-muted-foreground">
                        +{job.tags.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/20 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Archived jobs are hidden from the board
          </p>
          <Button
            size="sm"
            variant="ghost"
            onClick={closeArchivePanel}
            className="text-xs h-8"
          >
            Close
          </Button>
        </div>
      </div>
    </>
  );
}
