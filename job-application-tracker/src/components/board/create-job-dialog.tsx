"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import React, { useState } from "react";
import { createJobApplication } from "@/actions/job-applications";
import { createJobApplicationSchema } from "@/validations/job-application.schema";
import { useBoardStore } from "@/stores/use-board-store";

interface CreateJobApplicationDialogProps {
  columnId: string;
  boardId: string;
}

interface JobFormData {
  company: string;
  position: string;
  location: string;
  notes: string;
  salary: string;
  jobUrl: string;
  tags: string;
  description: string;
  interviewDate?: Date;
}

const INITIAL_FORM_DATA: JobFormData = {
  company: "",
  position: "",
  location: "",
  notes: "",
  salary: "",
  jobUrl: "",
  tags: "",
  description: "",
  interviewDate: undefined,
};

export default function CreateJobApplicationDialog({
  columnId,
  boardId,
}: CreateJobApplicationDialogProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addJob = useBoardStore((state) => state.addJob);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    // Client-side Zod Validation
    const validation = createJobApplicationSchema.safeParse({
      ...formData,
      columnId,
      boardId,
    });

    if (!validation.success) {
      setErrors(validation.error.flatten().fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createJobApplication(validation.data);

      if (result.error) {
        if (result.fieldErrors) {
          setErrors(result.fieldErrors as Record<string, string[]>);
        } else {
          setErrors({ form: [result.error] });
        }
        return;
      }

      if (result.data) {
        // Update Zustand store
        addJob(result.data);
      }

      setFormData(INITIAL_FORM_DATA);
      setErrors({});
      setOpen(false);
    } catch (err: unknown) {
      console.error(err);
      setErrors({
        form: [
          err instanceof Error
            ? err.message
            : "Failed to create application",
        ],
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setErrors({});
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full mb-4 justify-start text-muted-foreground border-dashed border-2 hover:text-foreground hover:border-solid hover:bg-muted/50"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Job
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Job Application</DialogTitle>
          <DialogDescription>Track a new job application</DialogDescription>
        </DialogHeader>

        {errors.form && (
          <div className="p-3 text-xs rounded-md bg-destructive/15 text-destructive border border-destructive/20 font-medium">
            {errors.form.join(", ")}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="company">Company *</Label>
                <Input
                  id="company"
                  value={formData.company}
                  onChange={(e) => {
                    setFormData({ ...formData, company: e.target.value });
                    if (errors.company) {
                      setErrors((prev) => ({ ...prev, company: [] }));
                    }
                  }}
                  className={errors.company?.length ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {errors.company?.[0] && (
                  <p className="text-[11px] text-destructive font-medium">{errors.company[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="position">Position *</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => {
                    setFormData({ ...formData, position: e.target.value });
                    if (errors.position) {
                      setErrors((prev) => ({ ...prev, position: [] }));
                    }
                  }}
                  className={errors.position?.length ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {errors.position?.[0] && (
                  <p className="text-[11px] text-destructive font-medium">{errors.position[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="Remote / New York, NY"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                />
                {errors.location?.[0] && (
                  <p className="text-[11px] text-destructive font-medium">{errors.location[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="salary">Salary</Label>
                <Input
                  id="salary"
                  placeholder="e.g., $100k - $150k"
                  value={formData.salary}
                  onChange={(e) =>
                    setFormData({ ...formData, salary: e.target.value })
                  }
                />
                {errors.salary?.[0] && (
                  <p className="text-[11px] text-destructive font-medium">{errors.salary[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="interviewDate">Interview Date</Label>
                <DatePicker
                  date={formData.interviewDate}
                  onSelect={(date) =>
                    setFormData({ ...formData, interviewDate: date })
                  }
                  placeholder="Select interview date"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jobUrl">Job URL</Label>
                <Input
                  id="jobUrl"
                  type="text"
                  placeholder="https://..."
                  value={formData.jobUrl}
                  onChange={(e) => {
                    setFormData({ ...formData, jobUrl: e.target.value });
                    if (errors.jobUrl) {
                      setErrors((prev) => ({ ...prev, jobUrl: [] }));
                    }
                  }}
                  className={errors.jobUrl?.length ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {errors.jobUrl?.[0] && (
                  <p className="text-[11px] text-destructive font-medium">{errors.jobUrl[0]}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input
                id="tags"
                placeholder="React, TypeScript, Remote"
                value={formData.tags}
                onChange={(e) =>
                  setFormData({ ...formData, tags: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                placeholder="Brief description of the role..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                rows={3}
                placeholder="Personal notes, referrals, thoughts..."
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
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding..." : "Add Application"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
