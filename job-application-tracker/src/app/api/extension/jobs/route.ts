import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board, Column, JobApplication } from "@/models";
import { initializeUserBoard } from "@/lib/init-user-board";
import { getCorsHeaders, handleOptions } from "@/lib/cors";
import { extensionJobSchema } from "@/validations/job-application.schema";

export async function OPTIONS(req: NextRequest) {
  return handleOptions(req);
}

export async function GET(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req);

  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: corsHeaders }
      );
    }

    await connectDB();
    const jobs = await JobApplication.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json(
      { success: true, jobs },
      { status: 200, headers: corsHeaders }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function POST(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req);

  try {
    const session = await getSession();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to Job Tracker." },
        { status: 401, headers: corsHeaders }
      );
    }

    const rawBody = await req.json().catch(() => ({}));
    const validation = extensionJobSchema.safeParse(rawBody);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: validation.error.issues[0]?.message || "Invalid job application data.",
          fieldErrors: validation.error.flatten().fieldErrors,
        },
        { status: 400, headers: corsHeaders }
      );
    }

    const {
      company,
      position,
      location,
      notes,
      salary,
      jobUrl,
      description,
      tags,
      columnId: reqColumnId,
      boardId: reqBoardId,
      status: reqStatus,
    } = validation.data;

    await connectDB();

    // Find or create user board
    let boardId = reqBoardId;
    let board = null;

    if (boardId) {
      board = await Board.findOne({ _id: boardId, userId: session.user.id });
    }

    if (!board) {
      board = await Board.findOne({ userId: session.user.id, name: "Job Hunt" });
    }

    if (!board) {
      board = await initializeUserBoard(session.user.id);
    }

    boardId = board._id.toString();

    // Determine column
    let columnId = reqColumnId;
    let column = null;

    if (columnId) {
      column = await Column.findOne({ _id: columnId, boardId });
    }

    if (!column) {
      // Find default column: "Applied" or first column
      column = await Column.findOne({ boardId, name: "Applied" });
      if (!column) {
        column = await Column.findOne({ boardId }).sort({ order: 1 });
      }
    }

    if (!column) {
      return NextResponse.json(
        { error: "No board column found to save job application." },
        { status: 400, headers: corsHeaders }
      );
    }

    columnId = column._id.toString();

    // Determine status
    let status = reqStatus;
    if (!status) {
      const colNameLower = column.name.toLowerCase();
      if (colNameLower.includes("wish")) status = "Saved";
      else if (colNameLower.includes("interview")) status = "interviewing";
      else if (colNameLower.includes("offer")) status = "Offer";
      else if (colNameLower.includes("reject")) status = "Rejected";
      else status = "Applied";
    }

    // Process tags (Zod schema already transforms string → string[])
    const processedTags: string[] = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : [];

    const maxOrder = (await JobApplication.findOne({ columnId })
      .sort({ order: -1 })
      .select("order")
      .lean()) as { order: number } | null;

    const jobApplication = await JobApplication.create({
      company: company.trim(),
      position: position.trim(),
      location: location?.trim() || "",
      notes: notes?.trim() || "",
      salary: salary?.trim() || "",
      jobUrl: jobUrl?.trim() || "",
      description: description?.trim() || "",
      columnId,
      boardId,
      userId: session.user.id,
      tags: processedTags,
      status,
      appliedDate: status === "applied" ? new Date() : undefined,
      order: maxOrder ? maxOrder.order + 1 : 0,
    });

    await Column.findByIdAndUpdate(columnId, {
      $push: { jobApplications: jobApplication._id },
    });

    revalidatePath("/dashboard");

    return NextResponse.json(
      {
        success: true,
        message: "Job saved successfully!",
        data: JSON.parse(JSON.stringify(jobApplication)),
      },
      { status: 201, headers: corsHeaders }
    );
  } catch (error: unknown) {
    console.error("Error creating job via extension:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to save job application",
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
