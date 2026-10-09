"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board, Column, JobApplication } from "@/models";
import {
  createJobApplicationSchema,
  updateJobApplicationSchema,
} from "@/validations/job-application.schema";

export async function createJobApplication(data: unknown) {
  const session = await getSession();

  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const validation = createJobApplicationSchema.safeParse(data);
  if (!validation.success) {
    return {
      error: validation.error.issues[0]?.message || "Validation failed",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  await connectDB();

  const {
    company,
    position,
    location,
    notes,
    salary,
    jobUrl,
    columnId,
    boardId,
    tags,
    description,
    interviewDate,
  } = validation.data;

  // Verify board ownership
  const board = await Board.findOne({
    _id: boardId,
    userId: session.user.id,
  });

  if (!board) {
    return { error: "Board not found" };
  }

  // Verify column belongs to board

  const column = await Column.findOne({
    _id: columnId,
    boardId: boardId,
  });

  if (!column) {
    return { error: "Column not found" };
  }

  const maxOrder = (await JobApplication.findOne({ columnId })
    .sort({ order: -1 })
    .select("order")
    .lean()) as { order: number } | null;

  const jobApplication = await JobApplication.create({
    company,
    position,
    location,
    notes,
    salary,
    jobUrl,
    columnId,
    boardId,
    userId: session.user.id,
    tags: tags || [],
    description,
    status: "applied",
    order: maxOrder ? maxOrder.order + 1 : 0,
    interviewDate: interviewDate ? new Date(interviewDate) : undefined,
  });

  await Column.findByIdAndUpdate(columnId, {
    $push: { jobApplications: jobApplication._id },
  });

  revalidatePath("/dashboard");

  return { data: JSON.parse(JSON.stringify(jobApplication)) };
}

export async function updateJobApplication(
  id: string,
  updates: unknown
) {
  const session = await getSession();

  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const validation = updateJobApplicationSchema.safeParse(updates);
  if (!validation.success) {
    return {
      error: validation.error.issues[0]?.message || "Validation failed",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  await connectDB();

  const jobApplication = await JobApplication.findById(id);

  if (!jobApplication) {
    return { error: "Job application not found" };
  }

  if (jobApplication.userId !== session.user.id) {
    return { error: "Unauthorized" };
  }

  const { columnId, order, ...otherUpdates } = validation.data;

  const updatesToApply: Partial<{
    company: string;
    position: string;
    location: string;
    notes: string;
    salary: string;
    jobUrl: string;
    columnId: string;
    order: number;
    tags: string[];
    description: string;
    status: string;
    appliedDate: Date;
    interviewDate: Date;
  }> = otherUpdates;

  const currentColumnId = jobApplication.columnId.toString();
  const newColumnId = columnId?.toString();

  const isMovingToDifferentColumn =
    newColumnId && newColumnId !== currentColumnId;

  if (isMovingToDifferentColumn) {
    await Column.findByIdAndUpdate(currentColumnId, {
      $pull: { jobApplications: id },
    });

    const jobsInTargetColumn = await JobApplication.find({
      columnId: newColumnId,
      _id: { $ne: id },
    })
      .sort({ order: 1 })
      .lean();

    let newOrderValue: number;

    if (order !== undefined && order !== null) {
      newOrderValue = order * 100;

      const jobsThatNeedToShift = jobsInTargetColumn.slice(order);
      for (const job of jobsThatNeedToShift) {
        await JobApplication.findByIdAndUpdate(job._id, {
          $set: { order: job.order + 100 },
        });
      }
    } else {
      if (jobsInTargetColumn.length > 0) {
        const lastJobOrder =
          jobsInTargetColumn[jobsInTargetColumn.length - 1].order || 0;
        newOrderValue = lastJobOrder + 100;
      } else {
        newOrderValue = 0;
      }
    }

    updatesToApply.columnId = newColumnId;
    updatesToApply.order = newOrderValue;

    await Column.findByIdAndUpdate(newColumnId, {
      $push: { jobApplications: id },
    });
  } else if (order !== undefined && order !== null) {
    const otherJobsInColumn = await JobApplication.find({
      columnId: currentColumnId,
      _id: { $ne: id },
    })
      .sort({ order: 1 })
      .lean();

    const currentJobOrder = jobApplication.order || 0;
    const currentPositionIndex = otherJobsInColumn.findIndex(
      (job) => job.order > currentJobOrder
    );
    const oldPositionindex =
      currentPositionIndex === -1
        ? otherJobsInColumn.length
        : currentPositionIndex;

    const newOrderValue = order * 100;

    if (order < oldPositionindex) {
      const jobsToShiftDown = otherJobsInColumn.slice(order, oldPositionindex);

      for (const job of jobsToShiftDown) {
        await JobApplication.findByIdAndUpdate(job._id, {
          $set: { order: job.order + 100 },
        });
      }
    } else if (order > oldPositionindex) {
      const jobsToShiftUp = otherJobsInColumn.slice(oldPositionindex, order);
      for (const job of jobsToShiftUp) {
        const newOrder = Math.max(0, job.order - 100);
        await JobApplication.findByIdAndUpdate(job._id, {
          $set: { order: newOrder },
        });
      }
    }

    updatesToApply.order = newOrderValue;
  }

  const updated = await JobApplication.findByIdAndUpdate(id, updatesToApply, {
    new: true,
  });

  revalidatePath("/dashboard");

  return { data: JSON.parse(JSON.stringify(updated)) };
}

export async function deleteJobApplication(id: string) {
  const session = await getSession();

  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  await connectDB();

  const jobApplication = await JobApplication.findById(id);

  if (!jobApplication) {
    return { error: "Job application not found" };
  }

  if (jobApplication.userId !== session.user.id) {
    return { error: "Unauthorized" };
  }

  await Column.findByIdAndUpdate(jobApplication.columnId, {
    $pull: { jobApplications: id },
  });

  await JobApplication.deleteOne({ _id: id });
  revalidatePath("/dashboard");

  return { success: true };
}

export async function archiveJobApplication(id: string) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  await connectDB();

  const jobApplication = await JobApplication.findById(id);
  if (!jobApplication) return { error: "Job application not found" };
  if (jobApplication.userId !== session.user.id) return { error: "Unauthorized" };

  const updated = await JobApplication.findByIdAndUpdate(
    id,
    { isArchived: true, archivedAt: new Date() },
    { new: true }
  );

  revalidatePath("/dashboard");
  return { data: JSON.parse(JSON.stringify(updated)) };
}

export async function unarchiveJobApplication(id: string) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  await connectDB();

  const jobApplication = await JobApplication.findById(id);
  if (!jobApplication) return { error: "Job application not found" };
  if (jobApplication.userId !== session.user.id) return { error: "Unauthorized" };

  const updated = await JobApplication.findByIdAndUpdate(
    id,
    { isArchived: false, $unset: { archivedAt: 1 } },
    { new: true }
  );

  revalidatePath("/dashboard");
  return { data: JSON.parse(JSON.stringify(updated)) };
}

export async function getArchivedJobApplications(boardId: string) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  await connectDB();

  const jobs = await JobApplication.find({
    boardId,
    userId: session.user.id,
    isArchived: true,
  })
    .sort({ archivedAt: -1 })
    .lean();

  return { data: JSON.parse(JSON.stringify(jobs)) };
}
