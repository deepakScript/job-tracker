"use client";

import { JobApplication, Column } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Edit2, ExternalLink, MoreVertical, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  deleteJobApplication,
  updateJobApplication,
} from "@/actions/job-applications";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import React, { useState, useEffect } from "react";
import { useBoardStore } from "@/stores/use-board-store";
import { updateJobApplicationSchema } from "@/validations/job-application.schema";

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
  const [editErrors, setEditErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openDetails = useBoardStore((state) => state.openDetails);
  const updateJobInStore = useBoardStore((state) => state.updateJob);
  const removeJobFromStore = useBoardStore((state) => state.removeJob);

  // Sync formData only when the job ID changes (i.e., a different job card),
  // not on every render. This prevents the infinite update loop.
  useEffect(() => {
    setFormData({
      company: job.company,
      position: job.position,
      location: job.location || "",
      notes: job.notes || "",
      salary: job.salary || "",
      jobUrl: job.jobUrl || "",
      columnId: job.columnId || "",
      tags: job.tags?.join(", ") || "",
      description: job.description || "",
      interviewDate: job.interviewDate ? new Date(job.interviewDate) : undefined,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job._id]);

  const [formData, setFormData] = useState<{
    company: string;
    position: string;
    location: string;
    notes: string;
    salary: string;
    jobUrl: string;
    columnId: string;
    tags: string;
    description: string;
    interviewDate?: Date;
  }>({
    company: job.company,
    position: job.position,
    location: job.location || "",
    notes: job.notes || "",
    salary: job.salary || "",
    jobUrl: job.jobUrl || "",
    columnId: job.columnId || "",
    tags: job.tags?.join(", ") || "",
    description: job.description || "",
    interviewDate: job.interviewDate ? new Date(job.interviewDate) : undefined,
  });

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setEditErrors({});

    const rawData = {
      ...formData,
      tags: formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
      interviewDate: formData.interviewDate,
    };

    const validation = updateJobApplicationSchema.safeParse(rawData);
    if (!validation.success) {
      setEditErrors(validation.error.flatten().fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      updateJobInStore(job._id, validation.data);

      const result = await updateJobApplication(job._id, validation.data);

      if (!result.error) {
        setIsEditing(false);
      } else {
        if (result.fieldErrors) {
          setEditErrors(result.fieldErrors as Record<string, string[]>);
        } else {
          setEditErrors({ form: [result.error] });
        }
      }
    } catch (err: any) {
      console.error("Failed to update job application: ", err);
      setEditErrors({ form: [err?.message || "Failed to update job"] });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    try {
      removeJobFromStore(job._id);
      await deleteJobApplication(job._id);
    } catch (err) {
      console.error("Failed to delete job application: ", err);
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
              <p className="text-xs text-muted-foreground mb-2">
                {job.company}
              </p>
              {job.location && (
                <p className="text-xs text-muted-foreground mb-2">
                  📍 {job.location}
                </p>
              )}
              {job.salary && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
                  💰 {job.salary}
                </p>
              )}
              {job.interviewDate && (
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900 w-fit">
                  <Calendar className="w-3 h-3" />
                  <span>Interview: {new Date(job.interviewDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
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

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Job Application</DialogTitle>
            <DialogDescription>Update your job application details</DialogDescription>
          </DialogHeader>

          {editErrors.form && (
            <div className="p-3 text-xs rounded-md bg-destructive/15 text-destructive border border-destructive/20 font-medium">
              {editErrors.form.join(", ")}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleUpdate}>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-company">Company *</Label>
                  <Input
                    id="edit-company"
                    value={formData.company}
                    onChange={(e) =>
                      setFormData({ ...formData, company: e.target.value })
                    }
                    className={editErrors.company?.length ? "border-destructive" : ""}
                  />
                  {editErrors.company?.[0] && (
                    <p className="text-[11px] text-destructive font-medium">{editErrors.company[0]}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-position">Position *</Label>
                  <Input
                    id="edit-position"
                    value={formData.position}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                    className={editErrors.position?.length ? "border-destructive" : ""}
                  />
                  {editErrors.position?.[0] && (
                    <p className="text-[11px] text-destructive font-medium">{editErrors.position[0]}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-location">Location</Label>
                  <Input
                    id="edit-location"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-salary">Salary</Label>
                  <Input
                    id="edit-salary"
                    placeholder="e.g., $100k - $150k"
                    value={formData.salary}
                    onChange={(e) =>
                      setFormData({ ...formData, salary: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-interviewDate">Interview Date</Label>
                  <DatePicker
                    date={formData.interviewDate}
                    onSelect={(date) =>
                      setFormData({ ...formData, interviewDate: date })
                    }
                    placeholder="Select interview date"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-jobUrl">Job URL</Label>
                  <Input
                    id="edit-jobUrl"
                    type="text"
                    placeholder="https://..."
                    value={formData.jobUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, jobUrl: e.target.value })
                    }
                    className={editErrors.jobUrl?.length ? "border-destructive" : ""}
                  />
                  {editErrors.jobUrl?.[0] && (
                    <p className="text-[11px] text-destructive font-medium">{editErrors.jobUrl[0]}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
                <Input
                  id="edit-tags"
                  placeholder="React, Tailwind, High Pay"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  rows={3}
                  placeholder="Brief description of the role..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea
                  id="edit-notes"
                  rows={4}
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
