import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { JobApplication, ScheduledEmail } from "@/models";
import { verifyWebhookSignature } from "@/lib/email/qstash";
import { sendEmailViaResend } from "@/lib/email/resend";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("upstash-signature");

    // Cryptographically verify QStash signature
    const isSimulation = req.headers.get("x-mock-simulation") === "true";
    const isValid = await verifyWebhookSignature({
      signature,
      body: rawBody,
      url: req.url,
      isSimulation,
    });

    if (!isValid) {
      console.warn("[QStash Webhook] Signature verification failed");
      return NextResponse.json(
        { error: "Invalid QStash signature" },
        { status: 401 }
      );
    }

    let payload: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(rawBody);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { error: "Invalid JSON payload in webhook body" },
          { status: 400 }
        );
      }
      payload = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload in webhook body" },
        { status: 400 }
      );
    }

    const { to, subject, body, jobApplicationId, action } = payload;

    // If QStash cron or worker triggers a background table check
    if (action === "check_interviews" || (!to && !subject)) {
      const { checkAndSendInterviewReminders } = await import(
        "@/lib/email/check-interview-reminders"
      );
      const scanResult = await checkAndSendInterviewReminders();
      return NextResponse.json({
        success: true,
        message: "Background interview check completed",
        ...scanResult,
      });
    }

    if (
      typeof to !== "string" ||
      typeof subject !== "string" ||
      typeof body !== "string"
    ) {
      return NextResponse.json(
        { error: "Missing required fields (to, subject, body)" },
        { status: 400 }
      );
    }

    if (jobApplicationId && typeof jobApplicationId !== "string") {
      return NextResponse.json(
        { error: "Invalid jobApplicationId" },
        { status: 400 }
      );
    }

    await connectDB();

    // STRICT BUSINESS RULE:
    // "for the sending of the email 1 days before the interview date, rejected application shouldn't read only in the applied and saved and interviewing"
    if (typeof jobApplicationId === "string" && jobApplicationId) {
      const job = await JobApplication.findById(jobApplicationId).lean();

      if (job) {
        const currentStatus = (job.status || "").toLowerCase().trim();
        const eligibleStatuses = ["applied", "saved", "interviewing", "screen"];

        if (currentStatus === "rejected" || !eligibleStatuses.includes(currentStatus)) {
          console.log(
            `[QStash Webhook] Application ${jobApplicationId} is in status '${job.status}'. Skipping reminder email delivery.`
          );

          // Update tracking status
          await ScheduledEmail.updateMany(
            { jobApplicationId, status: "queued" },
            {
              status: "cancelled_due_to_rejection",
              "deliveryDetails.error": `Skipped delivery because application status is '${job.status}' (only applied, saved, or interviewing are eligible).`,
            }
          );

          return NextResponse.json({
            success: true,
            status: "cancelled_due_to_rejection",
            message: `Email reminder skipped: Application status is '${job.status}'. Only applied, saved, and interviewing applications receive reminder emails.`,
          });
        }
      }
    }

    // Dispatch email through Resend
    const resendResult = await sendEmailViaResend({
      to,
      subject,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0;">
          <div style="margin-bottom: 20px; border-bottom: 2px solid #6366f1; padding-bottom: 12px;">
            <h2 style="margin: 0; color: #4338ca; font-size: 20px;">Job Tracker Notification</h2>
          </div>
          <div style="font-size: 15px; line-height: 1.6; white-space: pre-wrap; margin-bottom: 24px;">${body}</div>
          <div style="font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 16px;">
            This email was scheduled via Upstash QStash & dispatched via Resend.
          </div>
        </div>
      `,
      text: body,
    });

    if (!resendResult.success) {
      // Mark as failed in DB
      await ScheduledEmail.updateMany(
        { to, subject, status: "queued" },
        {
          status: "failed",
          "deliveryDetails.error": resendResult.error,
        }
      );

      return NextResponse.json(
        { error: resendResult.error || "Failed to dispatch email via Resend" },
        { status: 500 }
      );
    }

    // Mark as delivered
    await ScheduledEmail.updateMany(
      { to, subject, status: "queued" },
      {
        status: "delivered",
        "deliveryDetails.deliveredAt": new Date(),
        "deliveryDetails.resendId": resendResult.id,
      }
    );

    return NextResponse.json({
      success: true,
      status: "delivered",
      resendId: resendResult.id,
      isMock: resendResult.isMock,
      message: "Email successfully dispatched",
    });
  } catch (error: unknown) {
    console.error("[/api/qstash-webhook Error]:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
