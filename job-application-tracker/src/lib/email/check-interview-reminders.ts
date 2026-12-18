import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { sendEmailViaResend } from "@/lib/email/resend";

export interface CheckReminderResult {
  totalChecked: number;
  remindersSent: number;
  skippedRejected: number;
  details: Array<{
    jobId: string;
    company: string;
    position: string;
    interviewDate: Date;
    userEmail: string;
    status: string;
  }>;
}

/**
 * Background worker task:
 * 1. Reads the JobApplication table.
 * 2. Checks for applications where interviewDate is 1 day ahead (within next 24-36h window).
 * 3. Skips any applications that are marked as 'rejected' (only applied, saved, interviewing eligible).
 * 4. Resolves the owner user from the user collection.
 * 5. Sends the reminder email to the user via Resend.
 * 6. Marks the application with reminderSent = true to avoid duplicate emails.
 */
export async function checkAndSendInterviewReminders(): Promise<CheckReminderResult> {
  const mongooseInstance = await connectDB();
  const db = mongooseInstance.connection.db;
  if (!db) {
    throw new Error("Database connection not ready");
  }

  const now = new Date();
  // 1-day window: interviews occurring from now up to 36 hours ahead
  const startWindow = now;
  const endWindow = new Date(now.getTime() + 36 * 60 * 60 * 1000);

  // Read applications with interviewDate within the 1-day upcoming window
  const upcomingJobs = await db
    .collection("jobapplications")
    .find({
      interviewDate: {
        $gte: startWindow,
        $lte: endWindow,
      },
      reminderSent: { $ne: true },
    })
    .toArray();

  let remindersSent = 0;
  let skippedRejected = 0;
  const details: CheckReminderResult["details"] = [];

  // Eligible statuses per business requirement:
  // "rejected application shouldn't read only in the applied and saved and interviewing"
  const eligibleStatuses = ["applied", "saved", "interviewing", "screen", "wishlist"];

  for (const job of upcomingJobs) {
    const status = (job.status || "").toLowerCase().trim();

    // Check status rule
    if (status === "rejected" || !eligibleStatuses.includes(status)) {
      skippedRejected++;
      console.log(
        `[Reminder Background Check] Skipping job '${job.company}' (${job.position}): status is '${job.status}'. Rejected applications do not receive reminders.`
      );
      continue;
    }

    // Find the user who owns this application
    let user: Record<string, unknown> | null = null;
    try {
      if (mongoose.Types.ObjectId.isValid(job.userId)) {
        user = await db.collection("user").findOne({
          $or: [
            { _id: new mongoose.Types.ObjectId(job.userId) },
            { id: job.userId },
          ],
        });
      } else {
        user = await db.collection("user").findOne({ id: job.userId });
      }
    } catch (e) {
      console.error("[Reminder Background Check] User lookup error:", e);
    }

    if (!user || typeof user.email !== "string" || !user.email) {
      console.warn(
        `[Reminder Background Check] No user/email found for userId '${job.userId}'. Cannot dispatch reminder.`
      );
      continue;
    }

    const interviewDateFormatted = new Date(job.interviewDate).toLocaleString(
      "en-US",
      {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );

    const emailSubject = `⏰ 24-Hour Reminder: Upcoming Interview for ${job.position} at ${job.company}`;
    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; color: #1e293b; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0;">
        <div style="border-bottom: 2px solid #4f46e5; padding-bottom: 12px; margin-bottom: 20px;">
          <h2 style="color: #4338ca; margin: 0; font-size: 20px;">Interview Tomorrow!</h2>
          <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">Automated 1-Day Pre-Interview Notification</p>
        </div>
        <p style="font-size: 15px; line-height: 1.6;">Hi <strong>${typeof user.name === "string" ? user.name : "there"}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.6;">
          This is a friendly reminder that you have an interview scheduled for tomorrow:
        </p>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0;">
          <p style="margin: 4px 0; font-size: 14px;"><strong>Company:</strong> ${job.company}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Position:</strong> ${job.position}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Date & Time:</strong> ${interviewDateFormatted}</p>
          ${job.location ? `<p style="margin: 4px 0; font-size: 14px;"><strong>Location / Link:</strong> ${job.location}</p>` : ""}
          ${job.salary ? `<p style="margin: 4px 0; font-size: 14px;"><strong>Compensation:</strong> ${job.salary}</p>` : ""}
          ${job.notes ? `<p style="margin: 8px 0 0; font-size: 13px; color: #475569;"><strong>Notes:</strong><br/>${job.notes}</p>` : ""}
        </div>
        <p style="font-size: 14px; color: #475569;">
          Take some time today to review your notes, research the team, and test your setup. Good luck!
        </p>
        <div style="border-top: 1px solid #f1f5f9; padding-top: 14px; margin-top: 24px; font-size: 12px; color: #94a3b8;">
          Sent automatically by Job Application Tracker via Resend.
        </div>
      </div>
    `;

    // Send email to the user
    const sendResult = await sendEmailViaResend({
      to: user.email,
      subject: emailSubject,
      html: emailHtml,
      text: `Reminder: You have an interview for ${job.position} at ${job.company} on ${interviewDateFormatted}. Good luck!`,
    });

    if (sendResult.success) {
      // Mark reminder as sent so we never duplicate
      const targetId =
        typeof job._id === "string"
          ? new mongoose.Types.ObjectId(job._id)
          : job._id;
      await db.collection("jobapplications").updateOne(
        { _id: targetId },
        {
          $set: {
            reminderSent: true,
            reminderSentAt: new Date(),
          },
        }
      );

      remindersSent++;
      details.push({
        jobId: job._id.toString(),
        company: job.company,
        position: job.position,
        interviewDate: job.interviewDate,
        userEmail: user.email,
        status: "sent",
      });

      console.log(
        `[Reminder Background Check] Successfully dispatched 1-day reminder for '${job.company}' to ${user.email}`
      );
    } else {
      console.error(
        `[Reminder Background Check] Failed to send reminder email to ${user.email}:`,
        sendResult.error
      );
    }
  }

  return {
    totalChecked: upcomingJobs.length,
    remindersSent,
    skippedRejected,
    details,
  };
}
