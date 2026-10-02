import { Client, Receiver } from "@upstash/qstash";

const qstashToken = process.env.QSTASH_TOKEN || "";
const currentSigningKey = process.env.QSTASH_CURRENT_SIGNING_KEY || "";
const nextSigningKey = process.env.QSTASH_NEXT_SIGNING_KEY || "";

export const isLiveQStashConfigured =
  Boolean(qstashToken) && !qstashToken.startsWith("mock_");

export const qstashClient = isLiveQStashConfigured
  ? new Client({
      token: qstashToken,
      baseUrl: process.env.QSTASH_URL || "https://qstash.upstash.io",
    })
  : null;

export const qstashReceiver =
  currentSigningKey && !currentSigningKey.startsWith("mock_")
    ? new Receiver({
        currentSigningKey,
        nextSigningKey: nextSigningKey || currentSigningKey,
      })
    : null;

export interface PublishEmailJobParams {
  to: string;
  subject: string;
  body: string;
  type?: "custom" | "interview_reminder";
  jobApplicationId?: string;
  delaySeconds?: number;
  scheduledAt?: Date;
}

export async function publishEmailJob({
  to,
  subject,
  body,
  type = "custom",
  jobApplicationId,
  delaySeconds,
  scheduledAt,
}: PublishEmailJobParams) {
  const baseUrl =
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";
  const webhookUrl = `${baseUrl}/api/qstash-webhook`;

  const payload = {
    to,
    subject,
    body,
    type,
    jobApplicationId,
    scheduledAt: scheduledAt?.toISOString() || new Date().toISOString(),
  };

  if (qstashClient) {
    try {
      const publishOptions: {
        url: string;
        body: any;
        delay?: number;
        notBefore?: number;
      } = {
        url: webhookUrl,
        body: payload,
      };

      if (delaySeconds && delaySeconds > 0) {
        publishOptions.delay = delaySeconds;
      } else if (scheduledAt && scheduledAt.getTime() > Date.now()) {
        // notBefore accepts unix epoch timestamp in seconds
        publishOptions.notBefore = Math.floor(scheduledAt.getTime() / 1000);
      }

      const res = await qstashClient.publishJSON(publishOptions);

      return {
        success: true,
        messageId: res.messageId,
        isMock: false,
        webhookUrl,
      };
    } catch (error: any) {
      console.error("[QStash Error]:", error);
      let errorMsg = error.message || "Failed to publish to Upstash QStash";
      if (errorMsg.includes("read-only token")) {
        errorMsg = "Your QSTASH_TOKEN is a 'read_only' token. In your Upstash Console (QStash tab), copy the primary 'QSTASH_TOKEN' (publish/write token) rather than the read-only token.";
      }
      return {
        success: false,
        error: errorMsg,
        isMock: false,
      };
    }
  }

  // Development simulation mode when live QStash token is not provided
  const simulatedMessageId = `mock_msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  console.log(`[QStash Development Simulation] Message published:`, {
    messageId: simulatedMessageId,
    destination: webhookUrl,
    delaySeconds,
    scheduledAt: scheduledAt?.toISOString(),
    payload,
  });

  return {
    success: true,
    messageId: simulatedMessageId,
    isMock: true,
    webhookUrl,
  };
}

export async function verifyWebhookSignature({
  signature,
  body,
  url,
  isSimulation = false,
}: {
  signature: string | null;
  body: string;
  url?: string;
  isSimulation?: boolean;
}): Promise<boolean> {
  // Allow simulation in local dev mode or if explicitly requested
  if (isSimulation || !qstashReceiver) {
    return true;
  }

  if (!signature) {
    return false;
  }

  try {
    const isValid = await qstashReceiver.verify({
      signature,
      body,
      url,
    });
    return isValid;
  } catch (error) {
    console.error("[QStash Signature Verification Error]:", error);
    return false;
  }
}
