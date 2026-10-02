import mongoose, { Schema, Document } from "mongoose";

export interface IScheduledEmail extends Document {
  messageId: string;
  to: string;
  subject: string;
  body: string;
  type: "custom" | "interview_reminder";
  jobApplicationId?: mongoose.Types.ObjectId;
  scheduledAt: Date;
  status: "queued" | "delivered" | "failed" | "cancelled_due_to_rejection";
  deliveryDetails?: {
    deliveredAt?: Date;
    resendId?: string;
    error?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ScheduledEmailSchema = new Schema<IScheduledEmail>(
  {
    messageId: {
      type: String,
      required: true,
      index: true,
    },
    to: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["custom", "interview_reminder"],
      default: "custom",
    },
    jobApplicationId: {
      type: Schema.Types.ObjectId,
      ref: "JobApplication",
      index: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["queued", "delivered", "failed", "cancelled_due_to_rejection"],
      default: "queued",
      index: true,
    },
    deliveryDetails: {
      deliveredAt: Date,
      resendId: String,
      error: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.ScheduledEmail ||
  mongoose.model<IScheduledEmail>("ScheduledEmail", ScheduledEmailSchema);
