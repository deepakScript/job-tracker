"use client";

import React, { useState, useEffect } from "react";
import { JobApplication, Column } from "@/types";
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
import { Button } from "@/components/ui/button";
import { useBoardStore } from "@/stores/use-board-store";
import { updateJobApplication } from "@/actions/job-applications";
import { updateJobApplicationSchema } from "@/validations/job-application.schema";

interface EditJobDialogProps {
  job: JobApplication;
  columns: Column[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type EditFormData = {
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
};

function buildInitialFormData(job: JobApplication): EditFormData {
  return {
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
  };
}

export default function EditJobDialog({
  job,
  columns,
  open,
  onOpenChange,
}: EditJobDialogProps) {
  const [editErrors, setEditErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<EditFormData>(() =>
    buildInitialFormData(job)
  );

  const updateJobInStore = useBoardStore((state) => state.updateJob);

  // Sync formData when the job ID changes (different card opened)
  useEffect(() => {
    setFormData(buildInitialFormData(job));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job._id]);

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
        onOpenChange(false);
      } else {
        if (result.fieldErrors) {
          setEditErrors(result.fieldErrors as Record<string, string[]>);
        } else {
          setEditErrors({ form: [result.error] });
        }
      }
    } catch (err: unknown) {
      console.error("Failed to update job application: ", err);
      setEditErrors({
        form: [
          err instanceof Error ? err.message : "Failed to update job",
        ],
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
                  <p className="text-[11px] text-destructive font-medium">
                    {editErrors.company[0]}
                  </p>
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
                  <p className="text-[11px] text-destructive font-medium">
                    {editErrors.position[0]}
                  </p>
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
                  <p className="text-[11px] text-destructive font-medium">
                    {editErrors.jobUrl[0]}
                  </p>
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
              onClick={() => onOpenChange(false)}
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
  );
}
