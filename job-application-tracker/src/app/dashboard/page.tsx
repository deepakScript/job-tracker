import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board } from "@/models";
import { redirect } from "next/navigation";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import BoardSkeleton from "@/components/board/board-skeleton";

const KanbanBoard = dynamic(() => import("@/components/board/kanban-board"), {
  loading: () => <BoardSkeleton />,
});

async function getBoard(userId: string) {
  "use cache";

  await connectDB();

  const boardDoc = await Board.findOne({
    userId: userId,
    name: "Job Hunt",
  }).populate({
    path: "columns",
    populate: {
      path: "jobApplications",
    },
  });

  if (!boardDoc) return null;

  const board = JSON.parse(JSON.stringify(boardDoc));

  return board;
}

async function DashboardPage() {
  const session = await getSession();
  const board = await getBoard(session?.user.id ?? "");

  if (!session?.user) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Job Hunt</h1>
          <p className="text-muted-foreground">Track your job applications</p>
        </div>
        <KanbanBoard board={board} userId={session.user.id} />
      </div>
    </div>
  );
}

export default async function Dashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <div className="container mx-auto p-6">
            <div className="mb-6 space-y-2">
              <div className="h-9 w-44 rounded-md bg-muted animate-pulse" />
              <div className="h-4 w-56 rounded-md bg-muted animate-pulse" />
            </div>
            <BoardSkeleton />
          </div>
        </div>
      }
    >
      <DashboardPage />
    </Suspense>
  );
}
