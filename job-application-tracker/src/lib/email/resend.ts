import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY || "";
export const resend = apiKey && !apiKey.startsWith("re_mock") ? new Resend(apiKey) : null;

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
}

export async function sendEmailViaResend({
  to,
  subject,
  html,
  text,
  from = process.env.EMAIL_FROM || "Job Tracker <onboarding@resend.dev>",
}: SendEmailParams) {
  const recipients = Array.isArray(to) ? to : [to];

  // If live Resend client is configured, dispatch real email
  if (resend) {
    try {
      const data = await resend.emails.send({
        from,
        to: recipients,
        subject,
        html: html || text || "",
        text,
      });

      return {
        success: true,
        id: data.data?.id,
        isMock: false,
      };
    } catch (error: any) {
      console.error("[Resend Error]:", error);
      return {
        success: false,
        error: error.message || "Failed to send email via Resend",
        isMock: false,
      };
    }
  }

  // Development / Mock fallback when real API key is pending
  console.log(`[Resend Development Mock] Email dispatched:`, {
    from,
    to: recipients,
    subject,
    preview: (text || html || "").substring(0, 100),
  });

  return {
    success: true,
    id: `mock_resend_${Date.now()}`,
    isMock: true,
  };
}
