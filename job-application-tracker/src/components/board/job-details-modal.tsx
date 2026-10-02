"use client";

import React, { useState, useEffect } from "react";
import { JobApplication, Column } from "@/types";
import {
  Briefcase,
  Heart,
  Archive,
  Trash2,
  X,
  Pencil,
  FileText,
  MessageSquare,
  ExternalLink,
  ChevronDown,
  Check,
  RotateCcw,
  Sparkles,
  Bold,
  Underline,
  Italic,
  Strikethrough,
  Link2,
  List,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import {
  updateJobApplication,
  deleteJobApplication,
} from "@/actions/job-applications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateJobApplicationSchema } from "@/validations/job-application.schema";
import { useBoardStore } from "@/stores/use-board-store";

interface JobDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobApplication;
  columns: Column[];
  onJobUpdated?: (updated: Partial<JobApplication>) => void;
  onJobDeleted?: () => void;
}

type TabType = "overview" | "documents" | "questions";

interface StageInfo {
  id: string;
  name: string;
  defaultDate?: string;
}

const STAGES: StageInfo[] = [
  { id: "saved", name: "Saved" },
  { id: "applied", name: "Applied" },
  { id: "screen", name: "Screen" },
  { id: "interviewing", name: "Interviewing" },
  { id: "offer", name: "Offer" },
];

export default function JobDetailsModal({
  isOpen,
  onClose,
  job,
  columns,
  onJobUpdated,
  onJobDeleted,
}: JobDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [isEditingJobPosting, setIsEditingJobPosting] = useState<boolean>(false);

  // Form states
  const [position, setPosition] = useState(job.position);
  const [company, setCompany] = useState(job.company);
  const [location, setLocation] = useState(job.location || "N/A");
  const [salary, setSalary] = useState(job.salary || "N/A");
  const [jobType, setJobType] = useState("Internship");
  const [jobUrl, setJobUrl] = useState(job.jobUrl || "N/A");
  const [description, setDescription] = useState(job.description || "");
  const [tags, setTags] = useState(job.tags?.join(", ") || "");

  const [interviewDate, setInterviewDate] = useState<string>(
    job.interviewDate
      ? new Date(job.interviewDate).toISOString().slice(0, 16)
      : ""
  );

  // Status and timeline
  const initialStatus = (job.status || "applied").toLowerCase();
  const [status, setStatus] = useState<string>(initialStatus);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);

  // Stage dates
  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    month: "numeric",
    day: "numeric",
    year: "2-digit",
  }).format(new Date());

  const [stageDates, setStageDates] = useState<{ [key: string]: string }>({
    saved: "9/19/26",
    applied: "9/19/26",
  });

  // Notes
  const [notes, setNotes] = useState(job.notes || "");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [notesSavedNotice, setNotesSavedNotice] = useState(false);

  // Sync state when job prop updates
  useEffect(() => {
    setPosition(job.position);
    setCompany(job.company);
    setLocation(job.location || "N/A");
    setSalary(job.salary || "N/A");
    setJobUrl(job.jobUrl || "N/A");
    setDescription(job.description || "");
    setTags(job.tags?.join(", ") || "");
    setNotes(job.notes || "");
    setStatus((job.status || "applied").toLowerCase());
    setInterviewDate(
      job.interviewDate
        ? new Date(job.interviewDate).toISOString().slice(0, 16)
        : ""
    );
  }, [job]);

  // Determine stage active index
  const getStageIndex = (currentStatus: string) => {
    const norm = currentStatus.toLowerCase();
    if (norm === "saved" || norm.includes("wish")) return 0;
    if (norm === "applied") return 1;
    if (norm === "screen") return 2;
    if (norm === "interviewing" || norm.includes("interview")) return 3;
    if (norm === "offer") return 4;
    return 1;
  };

  const currentStageIndex = getStageIndex(status);

  const updateJobInStore = useBoardStore((state) => state.updateJob);
  const removeJobFromStore = useBoardStore((state) => state.removeJob);

  // Save updated job details
  async function handleSaveJobPosting() {
    try {
      const parsedTags = tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      const rawUpdates = {
        position,
        company,
        location: location === "N/A" ? "" : location,
        salary: salary === "N/A" ? "" : salary,
        jobUrl: jobUrl === "N/A" ? "" : jobUrl,
        description,
        tags: parsedTags,
        interviewDate: interviewDate ? new Date(interviewDate) : undefined,
      };

      const validation = updateJobApplicationSchema.safeParse(rawUpdates);
      if (!validation.success) {
        alert(validation.error.issues[0]?.message || "Validation error");
        return;
      }

      await updateJobApplication(job._id, validation.data);

      updateJobInStore(job._id, validation.data);
      onJobUpdated?.(validation.data);

      setIsEditingJobPosting(false);
      setIsEditingTitle(false);
    } catch (err) {
      console.error("Failed to update job posting:", err);
    }
  }

  // Update status when clicked from progress indicator or dropdown
  async function handleStatusChange(newStatus: string) {
    setStatus(newStatus);
    setIsStatusDropdownOpen(false);

    // Set date for newly reached stage if not set
    if (!stageDates[newStatus]) {
      setStageDates((prev) => ({ ...prev, [newStatus]: todayFormatted }));
    }

    // Attempt to find matching column in the board
    const matchingCol = columns.find((c) => {
      const colName = c.name.toLowerCase();
      const st = newStatus.toLowerCase();
      if (st === "saved" && (colName.includes("wish") || colName.includes("saved"))) return true;
      if (st === "applied" && colName.includes("applied")) return true;
      if (st === "screen" && colName.includes("screen")) return true;
      if (st === "interviewing" && colName.includes("interview")) return true;
      if (st === "offer" && colName.includes("offer")) return true;
      return false;
    });

    try {
      const updates = {
        status: newStatus,
        columnId: matchingCol ? matchingCol._id : job.columnId,
      };

      await updateJobApplication(job._id, updates);
      updateJobInStore(job._id, updates);
      onJobUpdated?.(updates);
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  }

  // Save notes
  async function handleSaveNotes() {
    setIsSavingNotes(true);
    try {
      await updateJobApplication(job._id, { notes });
      updateJobInStore(job._id, { notes });
      onJobUpdated?.({ notes });
      setNotesSavedNotice(true);
      setTimeout(() => setNotesSavedNotice(false), 2000);
    } catch (err) {
      console.error("Failed to save notes:", err);
    } finally {
      setIsSavingNotes(false);
    }
  }

  // Delete job
  async function handleDeleteJob() {
    if (!confirm("Are you sure you want to delete this job application?")) return;
    try {
      removeJobFromStore(job._id);
      await deleteJobApplication(job._id);
      onJobDeleted?.();
      onClose();
    } catch (err) {
      console.error("Failed to delete job application:", err);
    }
  }

  // Text formatting tool helpers
  function insertFormat(prefix: string, suffix: string = "") {
    setNotes((prev) => `${prev}${prefix}text${suffix}`);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-over Drawer Panel from right */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-4xl bg-background border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          {/* TOP HEADER */}
          <div className="px-6 py-5 border-b border-border flex items-center justify-between gap-4 bg-background">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* Briefcase Icon in Cyan / Sky-blue Rounded Box */}
              <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-500 dark:text-sky-400 flex items-center justify-center shrink-0 shadow-xs">
                <Briefcase className="w-6 h-6" />
              </div>

              {/* Title & Company */}
              <div className="min-w-0">
                {isEditingTitle ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      className="h-8 text-base font-bold py-1 w-64"
                      autoFocus
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-emerald-600"
                      onClick={handleSaveJobPosting}
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground"
                      onClick={() => setIsEditingTitle(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-foreground truncate">
                      {position}
                    </h2>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="p-1 text-muted-foreground hover:text-foreground rounded transition-colors"
                      title="Edit job title"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <p className="text-sm font-medium text-muted-foreground truncate">
                  {company}
                </p>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-2">
              {/* Favorite */}
              <button
                type="button"
                onClick={() => setIsFavorite(!isFavorite)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  isFavorite
                    ? "border-rose-300 text-rose-600 bg-rose-50 dark:bg-rose-950/30"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
                {isFavorite ? "Favorited" : "Unfavorite"}
              </button>

              {/* Archive */}
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted flex items-center gap-1.5 transition-colors"
              >
                <Archive className="w-3.5 h-3.5" />
                Archive
              </button>

              {/* Delete */}
              <button
                type="button"
                onClick={handleDeleteJob}
                className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>

              {/* Close ✕ */}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 ml-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* TABS NAVIGATION */}
          <div className="px-6 py-2.5 border-b border-border flex items-center gap-2 overflow-x-auto bg-muted/20">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-3.5 py-1.5 rounded-md text-xs flex items-center gap-2 transition-all ${
                activeTab === "overview"
                  ? "border border-border bg-card shadow-xs text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground font-medium hover:bg-muted/50"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-sky-500" />
              Overview
            </button>

            <button
              onClick={() => setActiveTab("documents")}
              className={`px-3.5 py-1.5 rounded-md text-xs flex items-center gap-2 transition-all ${
                activeTab === "documents"
                  ? "border border-border bg-card shadow-xs text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground font-medium hover:bg-muted/50"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Documents
            </button>

            <button
              onClick={() => setActiveTab("questions")}
              className={`px-3.5 py-1.5 rounded-md text-xs flex items-center gap-2 transition-all ${
                activeTab === "questions"
                  ? "border border-border bg-card shadow-xs text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground font-medium hover:bg-muted/50"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Questions</span>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                Coming Soon
              </span>
            </button>
          </div>

          {/* MAIN MODAL CONTENT */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-full">
                {/* LEFT COLUMN: Job Posting details */}
                <div className="md:col-span-7 space-y-6">
                  {/* Job Posting Box */}
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-border/80">
                      <h3 className="font-semibold text-base text-foreground">
                        Job Posting
                      </h3>
                      <button
                        onClick={() => setIsEditingJobPosting(!isEditingJobPosting)}
                        className="p-1 text-muted-foreground hover:text-foreground rounded transition-colors"
                        title="Edit posting details"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>

                    {isEditingJobPosting ? (
                      <div className="space-y-4 bg-muted/20 p-4 rounded-xl border border-border">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-medium text-muted-foreground">
                              Location
                            </label>
                            <Input
                              value={location}
                              onChange={(e) => setLocation(e.target.value)}
                              className="mt-1 h-8 text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-muted-foreground">
                              Salary
                            </label>
                            <Input
                              value={salary}
                              onChange={(e) => setSalary(e.target.value)}
                              className="mt-1 h-8 text-sm"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-medium text-muted-foreground">
                              Job Type
                            </label>
                            <Input
                              value={jobType}
                              onChange={(e) => setJobType(e.target.value)}
                              className="mt-1 h-8 text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-muted-foreground">
                              URL
                            </label>
                            <Input
                              value={jobUrl}
                              onChange={(e) => setJobUrl(e.target.value)}
                              className="mt-1 h-8 text-sm"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-medium text-muted-foreground">
                            Interview Date & Time
                          </label>
                          <Input
                            type="datetime-local"
                            value={interviewDate}
                            onChange={(e) => setInterviewDate(e.target.value)}
                            className="mt-1 h-8 text-sm"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-muted-foreground">
                            Tags (comma separated)
                          </label>
                          <Input
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            className="mt-1 h-8 text-sm"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-muted-foreground">
                            Description
                          </label>
                          <Textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="mt-1 text-sm"
                          />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setIsEditingJobPosting(false)}
                          >
                            Cancel
                          </Button>
                          <Button size="sm" onClick={handleSaveJobPosting}>
                            Save Changes
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* 2x2 Grid exactly as in screenshot */}
                        <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">
                              Location
                            </p>
                            <p className="text-sm font-medium text-foreground">
                              {location}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">
                              Salary
                            </p>
                            <p className="text-sm font-medium text-foreground">
                              {salary}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">
                              Job type
                            </p>
                            <p className="text-sm font-medium text-foreground">
                              {jobType}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">
                              URL
                            </p>
                            {jobUrl && jobUrl !== "N/A" ? (
                              <a
                                href={jobUrl.startsWith("http") ? jobUrl : `https://${jobUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                              >
                                View Posting <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            ) : (
                              <p className="text-sm font-medium text-foreground">
                                N/A
                              </p>
                            )}
                          </div>

                          <div className="col-span-2 pt-2 border-t border-border">
                            <p className="text-xs text-muted-foreground mb-1">
                              Interview Date
                            </p>
                            {interviewDate ? (
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-muted/30 p-2.5 rounded-lg border border-border">
                                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                  <Calendar className="w-4 h-4 text-primary" />
                                  <span>{new Date(interviewDate).toLocaleString()}</span>
                                </div>
                                {status === "rejected" ? (
                                  <span className="text-xs text-muted-foreground">
                                    Excluded: Rejected application
                                  </span>
                                ) : (
                                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>Automated 1-day reminder active</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="text-xs text-muted-foreground italic">
                                No interview date set. Edit posting to set interview date.
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Description */}
                        {description && (
                          <div className="pt-4 border-t border-border">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                              Role Description
                            </p>
                            <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                              {description}
                            </p>
                          </div>
                        )}

                        {/* Tags */}
                        {tags && (
                          <div className="pt-2">
                            <div className="flex flex-wrap gap-1.5">
                              {tags
                                .split(",")
                                .map((t) => t.trim())
                                .filter((t) => t.length > 0)
                                .map((tag, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2.5 py-1 text-xs rounded-full bg-primary/10 text-primary font-medium"
                                  >
                                    {tag}
                                  </span>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT COLUMN: Application Status & Notes */}
                <div className="md:col-span-5 space-y-6 md:border-l md:border-border md:pl-6">
                  {/* CARD 1: APPLICATION STATUS */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm text-foreground">
                      Application Status
                    </h3>

                    {/* Status Select Box */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                        className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-border bg-card text-foreground text-sm font-medium shadow-xs hover:border-primary/50 transition-colors"
                      >
                        <span className="capitalize">{status}</span>
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      </button>

                      {/* Dropdown Options */}
                      {isStatusDropdownOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-20"
                            onClick={() => setIsStatusDropdownOpen(false)}
                          />
                          <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-popover border border-border rounded-lg shadow-lg py-1">
                            {STAGES.map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => handleStatusChange(s.id)}
                                className="w-full px-3.5 py-2 text-left text-sm hover:bg-muted flex items-center justify-between capitalize"
                              >
                                <span>{s.name}</span>
                                {status === s.id && (
                                  <Check className="w-4 h-4 text-cyan-500" />
                                )}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* VERTICAL PROGRESS TIMELINE (Read-only visual indicator) */}
                    <div className="pt-2 pl-2">
                      <div className="relative flex flex-col space-y-7">
                        {STAGES.map((stage, idx) => {
                          const isDoneOrCurrent = idx <= currentStageIndex;
                          const isLast = idx === STAGES.length - 1;
                          const stageDate = stageDates[stage.id];

                          return (
                            <div key={stage.id} className="relative flex items-start gap-3 select-none">
                              {/* Connector Line to next stage */}
                              {!isLast && (
                                <div
                                  className={`absolute left-[7px] top-[14px] w-[2px] h-[34px] -ml-[1px] transition-colors ${
                                    idx < currentStageIndex
                                      ? "bg-cyan-500 dark:bg-cyan-400"
                                      : "bg-muted-foreground/25"
                                  }`}
                                />
                              )}

                              {/* Stage Indicator Dot (Read-only) */}
                              <div className="relative z-10 flex items-center justify-center">
                                {isDoneOrCurrent ? (
                                  <span className="w-3.5 h-3.5 rounded-full border-2 border-cyan-500 dark:border-cyan-400 bg-background flex items-center justify-center">
                                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400" />
                                  </span>
                                ) : (
                                  <span className="w-3.5 h-3.5 rounded-full border-2 border-muted-foreground/35 bg-background" />
                                )}
                              </div>

                              {/* Stage Label & Date (Read-only) */}
                              <div className="flex items-center gap-2 text-sm leading-none pt-0.5">
                                <span
                                  className={`font-semibold transition-colors ${
                                    isDoneOrCurrent
                                      ? "text-foreground font-semibold"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {stage.name}
                                </span>

                                {/* Date display (Read-only) */}
                                {isDoneOrCurrent && stageDate && (
                                  <span className="text-xs text-cyan-600 dark:text-cyan-400 font-medium">
                                    {stageDate}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* CARD 2: NOTES (exact screenshot design) */}
                  <div className="space-y-2 pt-2 border-t border-border">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-foreground">
                        Notes
                      </h3>
                      {notesSavedNotice && (
                        <span className="text-xs text-emerald-600 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Saved
                        </span>
                      )}
                    </div>

                    {/* Rich Formatting Toolbar */}
                    <div className="flex items-center gap-1 p-1 rounded-md border border-border bg-muted/20 text-muted-foreground text-xs">
                      <button
                        type="button"
                        onClick={() => insertFormat("**", "**")}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted hover:text-foreground font-bold"
                        title="Bold"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat("<u>", "</u>")}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted hover:text-foreground"
                        title="Underline"
                      >
                        <Underline className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat("*", "*")}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted hover:text-foreground italic"
                        title="Italic"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat("~~", "~~")}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted hover:text-foreground"
                        title="Strikethrough"
                      >
                        <Strikethrough className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat("[Link](", ")")}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted hover:text-foreground"
                        title="Link"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat("\n- ")}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted hover:text-foreground"
                        title="Bullet list"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotes("")}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted hover:text-foreground ml-auto"
                        title="Clear"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Notes Textarea */}
                    <Textarea
                      rows={5}
                      placeholder="Add notes, reminders, or contacts for this job"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      onBlur={handleSaveNotes}
                      className="text-xs leading-relaxed resize-y border-border focus-visible:ring-cyan-500"
                    />

                    <div className="flex justify-end pt-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-muted-foreground hover:text-foreground"
                        onClick={handleSaveNotes}
                        disabled={isSavingNotes}
                      >
                        {isSavingNotes ? "Saving..." : "Save Note"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENTS TAB */}
            {activeTab === "documents" && (
              <div className="space-y-6 max-w-2xl">
                <h3 className="text-lg font-semibold text-foreground">
                  Application Documents
                </h3>
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-muted/20 hover:border-primary/40 transition-colors">
                  <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-medium text-foreground mb-1">
                    Upload tailored resume or cover letter
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    PDF, DOCX up to 10MB
                  </p>
                  <Button size="sm" variant="outline">
                    Browse Files
                  </Button>
                </div>
              </div>
            )}

            {/* QUESTIONS TAB (Coming Soon) */}
            {activeTab === "questions" && (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-md mx-auto space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center border border-border text-foreground shadow-xs">
                  <MessageSquare className="w-6 h-6 text-muted-foreground" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-center gap-2">
                    <h3 className="text-base font-semibold text-foreground">
                      Interview Questions
                    </h3>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                      Coming Soon
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    AI-powered interview preparation questions tailored for {position} at {company} are currently in development and will be available soon.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* FLOATING / BOTTOM FEEDBACK BUTTON (matching screenshot) */}
          <div className="px-6 py-3 border-t border-border flex justify-end bg-background">
            <button
              type="button"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white text-xs font-semibold shadow-md flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 fill-white" />
              Feedback
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
