import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board } from "@/models";
import { initializeUserBoard } from "@/lib/init-user-board";
import { getCorsHeaders, handleOptions } from "@/lib/cors";

export async function OPTIONS(req: NextRequest) {
  return handleOptions(req);
}

export async function GET(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req);

  try {
    const session = await getSession();

    if (!session?.user) {
      return NextResponse.json(
        {
          authenticated: false,
          signInUrl: "/sign-in",
          message: "User is not logged in",
        },
        { status: 200, headers: corsHeaders }
      );
    }

    await connectDB();

    let board = await Board.findOne({
      userId: session.user.id,
      name: "Job Hunt",
    }).populate("columns");

    if (!board) {
      await initializeUserBoard(session.user.id);
      board = await Board.findOne({
        userId: session.user.id,
        name: "Job Hunt",
      }).populate("columns");
    }

    type ColumnEntry = { id: string; name: string; order: number };

    const columns: ColumnEntry[] = (board?.columns || []).map((col: { _id: { toString(): string }; name: string; order: number }) => ({
      id: col._id.toString(),
      name: col.name,
      order: col.order,
    }));

    // Sort columns by order
    columns.sort((a: ColumnEntry, b: ColumnEntry) => a.order - b.order);

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
        },
        board: {
          id: board?._id?.toString(),
          name: board?.name,
        },
        columns,
      },
      { status: 200, headers: corsHeaders }
    );
  } catch (error: unknown) {
    console.error("Error in /api/extension/session:", error);
    return NextResponse.json(
      {
        authenticated: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
