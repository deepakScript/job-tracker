import { create } from "zustand";
import { Board, Column, JobApplication } from "@/types";
import { updateJobApplication } from "@/actions/job-applications";

function statusFromColumnName(columnName: string): string {
  const n = columnName.toLowerCase();
  if (n.includes("wish") || n.includes("saved")) return "Saved";
  if (n.includes("applied")) return "Applied";
  if (n.includes("screen")) return "Screen";
  if (n.includes("interview")) return "Interviewing";
  if (n.includes("offer")) return "Offer";
  if (n.includes("reject")) return "Rejected";
  return "Applied";
}

export interface BoardState {
  // Board & Columns
  board: Board | null;
  columns: Column[];
  setBoard: (board: Board | null) => void;
  setColumns: (columns: Column[]) => void;
  addJob: (job: JobApplication) => void;
  updateJob: (jobId: string, updates: Partial<JobApplication>) => void;
  removeJob: (jobId: string) => void;
  moveJob: (
    jobApplicationId: string,
    newColumnId: string,
    newOrder: number,
    targetColumnName?: string
  ) => Promise<void>;

  // Archive
  archivedJobs: JobApplication[];
  setArchivedJobs: (jobs: JobApplication[]) => void;
  archiveJob: (jobId: string) => void;
  unarchiveJob: (jobId: string, targetColumnId: string) => void;
  isArchivePanelOpen: boolean;
  openArchivePanel: () => void;
  closeArchivePanel: () => void;

  // Filters & Search
  searchTerm: string;
  selectedTags: string[];
  selectedStatus: string;
  sortBy: "date" | "company" | "position";
  sortOrder: "asc" | "desc";
  selectedColumn: string;
  viewMode: "board" | "list";

  setSearchTerm: (term: string) => void;
  setSelectedTags: (tags: string[]) => void;
  toggleTag: (tag: string) => void;
  setSelectedStatus: (status: string) => void;
  setSortBy: (sortBy: "date" | "company" | "position") => void;
  setSortOrder: (order: "asc" | "desc") => void;
  setSelectedColumn: (column: string) => void;
  setViewMode: (mode: "board" | "list") => void;
  resetFilters: () => void;

  // Modals & Active View state
  selectedJobForDetails: JobApplication | null;
  isDetailsOpen: boolean;
  isCreateDialogOpen: boolean;
  defaultColumnForCreate: string | undefined;

  openDetails: (job: JobApplication) => void;
  closeDetails: () => void;
  openCreateDialog: (columnId?: string) => void;
  closeCreateDialog: () => void;
}

export const useBoardStore = create<BoardState>((set) => ({
  // Initial Board state
  board: null,
  columns: [],

  setBoard: (board) =>
    set({
      board,
      columns: board?.columns
        ? board.columns.map((col) => ({
            ...col,
            jobApplications: (col.jobApplications || []).filter(
              (j) => !j.isArchived
            ),
          }))
        : [],
      // Seed archivedJobs from board data
      archivedJobs: board?.columns
        ? board.columns
            .flatMap((col) => col.jobApplications || [])
            .filter((j) => j.isArchived)
        : [],
    }),

  setColumns: (columns) => set({ columns }),

  addJob: (newJob) =>
    set((state) => {
      const updatedColumns = state.columns.map((col) => {
        if (col._id === newJob.columnId) {
          return {
            ...col,
            jobApplications: [newJob, ...(col.jobApplications || [])],
          };
        }
        return col;
      });
      return { columns: updatedColumns };
    }),

  updateJob: (jobId, updates) =>
    set((state) => {
      const updatedColumns = state.columns.map((col) => ({
        ...col,
        jobApplications: (col.jobApplications || []).map((j) =>
          j._id === jobId ? { ...j, ...updates } : j
        ),
      }));

      const updatedSelectedJob =
        state.selectedJobForDetails && state.selectedJobForDetails._id === jobId
          ? { ...state.selectedJobForDetails, ...updates }
          : state.selectedJobForDetails;

      return {
        columns: updatedColumns,
        selectedJobForDetails: updatedSelectedJob,
      };
    }),

  removeJob: (jobId) =>
    set((state) => ({
      columns: state.columns.map((col) => ({
        ...col,
        jobApplications: (col.jobApplications || []).filter((j) => j._id !== jobId),
      })),
      archivedJobs: state.archivedJobs.filter((j) => j._id !== jobId),
      selectedJobForDetails:
        state.selectedJobForDetails?._id === jobId ? null : state.selectedJobForDetails,
      isDetailsOpen:
        state.selectedJobForDetails?._id === jobId ? false : state.isDetailsOpen,
    })),

  // Archive
  archivedJobs: [],
  isArchivePanelOpen: false,

  setArchivedJobs: (jobs) => set({ archivedJobs: jobs }),

  openArchivePanel: () => set({ isArchivePanelOpen: true }),
  closeArchivePanel: () => set({ isArchivePanelOpen: false }),

  archiveJob: (jobId) =>
    set((state) => {
      let archivedJob: JobApplication | undefined;
      const updatedColumns = state.columns.map((col) => {
        const job = col.jobApplications.find((j) => j._id === jobId);
        if (job) archivedJob = { ...job, isArchived: true, archivedAt: new Date().toISOString() };
        return {
          ...col,
          jobApplications: col.jobApplications.filter((j) => j._id !== jobId),
        };
      });
      return {
        columns: updatedColumns,
        archivedJobs: archivedJob
          ? [archivedJob, ...state.archivedJobs]
          : state.archivedJobs,
        selectedJobForDetails:
          state.selectedJobForDetails?._id === jobId
            ? null
            : state.selectedJobForDetails,
        isDetailsOpen:
          state.selectedJobForDetails?._id === jobId ? false : state.isDetailsOpen,
      };
    }),

  unarchiveJob: (jobId, targetColumnId) =>
    set((state) => {
      const job = state.archivedJobs.find((j) => j._id === jobId);
      if (!job) return {};
      const restoredJob = { ...job, isArchived: false, archivedAt: undefined, columnId: targetColumnId };
      const updatedColumns = state.columns.map((col) => {
        if (col._id === targetColumnId) {
          return { ...col, jobApplications: [restoredJob, ...col.jobApplications] };
        }
        return col;
      });
      return {
        columns: updatedColumns,
        archivedJobs: state.archivedJobs.filter((j) => j._id !== jobId),
      };
    }),

  moveJob: async (jobApplicationId, newColumnId, newOrder, targetColumnName) => {
    const newStatus = targetColumnName ? statusFromColumnName(targetColumnName) : undefined;

    set((state) => {
      const newColumns = state.columns.map((col) => ({
        ...col,
        jobApplications: [...(col.jobApplications || [])],
      }));

      let jobToMove: JobApplication | null = null;

      for (const col of newColumns) {
        const jobIndex = col.jobApplications.findIndex((j) => j._id === jobApplicationId);
        if (jobIndex !== -1) {
          jobToMove = col.jobApplications[jobIndex];
          col.jobApplications = col.jobApplications.filter((j) => j._id !== jobApplicationId);
          break;
        }
      }

      if (jobToMove) {
        const targetCol = newColumns.find((c) => c._id === newColumnId);
        if (targetCol) {
          const currentJobs = [...targetCol.jobApplications];
          currentJobs.splice(newOrder, 0, {
            ...jobToMove,
            columnId: newColumnId,
            order: newOrder * 100,
            ...(newStatus ? { status: newStatus } : {}),
          });

          targetCol.jobApplications = currentJobs.map((j, idx) => ({
            ...j,
            order: idx * 100,
          }));
        }
      }

      return { columns: newColumns };
    });

    try {
      await updateJobApplication(jobApplicationId, {
        columnId: newColumnId,
        order: newOrder,
        ...(newStatus ? { status: newStatus } : {}),
      });
    } catch (err) {
      console.error("Failed to persist job move:", err);
    }
  },

  // Filters & Search
  searchTerm: "",
  selectedTags: [],
  selectedStatus: "all",
  sortBy: "date",
  sortOrder: "desc",
  selectedColumn: "all",
  viewMode: "board",

  setSearchTerm: (searchTerm) => set({ searchTerm }),
  setSelectedTags: (selectedTags) => set({ selectedTags }),
  toggleTag: (tag) =>
    set((state) => {
      const exists = state.selectedTags.includes(tag);
      return {
        selectedTags: exists
          ? state.selectedTags.filter((t) => t !== tag)
          : [...state.selectedTags, tag],
      };
    }),
  setSelectedStatus: (selectedStatus) => set({ selectedStatus }),
  setSortBy: (sortBy) => set({ sortBy }),
  setSortOrder: (sortOrder) => set({ sortOrder }),
  setSelectedColumn: (selectedColumn) => set({ selectedColumn }),
  setViewMode: (viewMode) => set({ viewMode }),
  resetFilters: () =>
    set({
      searchTerm: "",
      selectedTags: [],
      selectedStatus: "all",
      sortBy: "date",
      sortOrder: "desc",
      selectedColumn: "all",
    }),

  // Modals & Active View state
  selectedJobForDetails: null,
  isDetailsOpen: false,
  isCreateDialogOpen: false,
  defaultColumnForCreate: undefined,

  openDetails: (job) =>
    set({
      selectedJobForDetails: job,
      isDetailsOpen: true,
    }),
  closeDetails: () =>
    set({
      isDetailsOpen: false,
      selectedJobForDetails: null,
    }),
  openCreateDialog: (columnId) =>
    set({
      isCreateDialogOpen: true,
      defaultColumnForCreate: columnId,
    }),
  closeCreateDialog: () =>
    set({
      isCreateDialogOpen: false,
      defaultColumnForCreate: undefined,
    }),
}));
