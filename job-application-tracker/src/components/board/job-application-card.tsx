"use client";

import { JobApplication, Column } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Archive, Calendar, Edit2, ExternalLink, MoreVertical, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { deleteJobApplication, archiveJobApplication } from "@/actions/job-applications";
import React, { useState } from "react";
import { useBoardStore } from "@/stores/use-board-store";
import EditJobDialog from "./edit-job-dialog";

interface JobApplicationCardProps {
  job: JobApplication;
  columns: Column[];
  dragHandleProps?: React.HTMLAttributes<HTMLElement>;
}

export default function JobApplicationCard({
  job,
  columns,
  dragHandleProps,
}: JobApplicationCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  const openDetails = useBoardStore((state) => state.openDetails);
  const removeJobFromStore = useBoardStore((state) => state.removeJob);
  const archiveJobInStore = useBoardStore((state) => state.archiveJob);
  const openArchivePanel = useBoardStore((state) => state.openArchivePanel);

  async function handleDelete() {
    try {
      removeJobFromStore(job._id);
      await deleteJobApplication(job._id);
    } catch (err) {
      console.error("Failed to delete job application: ", err);
    }
  }

  async function handleArchive() {
    try {
      archiveJobInStore(job._id);
      openArchivePanel();
      await archiveJobApplication(job._id);
    } catch (err) {
      console.error("Failed to archive job application: ", err);
    }
  }

  return (
    <>
      <Card
        className="cursor-pointer transition-shadow hover:shadow-lg group shadow-sm hover:border-primary/50 overflow-hidden no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        {...dragHandleProps}
        onClick={() => openDetails(job)}
      >
        <CardContent className="p-4 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm mb-1 text-foreground">{job.position}</h3>
              <p className="text-xs text-muted-foreground mb-2">{job.company}</p>

              {job.location && (
                <p className="text-xs text-muted-foreground mb-2">
                  {job.location}
                </p>
              )}
              {job.salary && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
                  Rs. {job.salary}
                </p>
              )}
              {job.interviewDate && (
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900 w-fit">
                  <Calendar className="w-3 h-3" />
                  <span>
                    Interview:{" "}
                    {new Date(job.interviewDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </p>
              )}
              {job.tags && job.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {job.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 text-[10px] rounded-full bg-secondary text-secondary-foreground font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {job.jobUrl && (
                <a
                  href={job.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  View Posting <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {/* Context menu */}
            <div
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openDetails(job)}>
                    View Details
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Edit2 className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleArchive}>
                    <Archive className="mr-2 h-4 w-4" />
                    Archive
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => handleDelete()}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit dialog is in its own file */}
      <EditJobDialog
        job={job}
        columns={columns}
        open={isEditing}
        onOpenChange={setIsEditing}
      />
    </>
  );
}
