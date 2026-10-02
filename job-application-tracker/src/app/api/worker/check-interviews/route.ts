import { NextRequest, NextResponse } from "next/server";
import { checkAndSendInterviewReminders } from "@/lib/email/check-interview-reminders";


export async function GET() {
  try {
    const result = await checkAndSendInterviewReminders();
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...result,
    });
  } catch (error: any) {
    console.error("[/api/worker/check-interviews Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to run interview reminder check" },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
