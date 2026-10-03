/**
 * Application Environment Configuration
 * Simple, type-safe environment variable access with sensible development fallbacks.
 */

const nodeEnv = process.env.NODE_ENV || "development";

export const env = {
  // Environment Mode
  NODE_ENV: nodeEnv,
  isProduction: nodeEnv === "production",
  isDevelopment: nodeEnv === "development",
  isTest: nodeEnv === "test",

  // URLs
  APP_URL:
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000",
  NEXT_PUBLIC_APP_URL:
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  NEXT_PUBLIC_BETTER_AUTH_URL:
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000",

  // Database (MongoDB)
  MONGODB_URI: process.env.MONGODB_URI || "",
  MONGODB_USERNAME: process.env.MONGODB_USERNAME,
  MONGODB_PASSWORD: process.env.MONGODB_PASSWORD,

  // Better Auth
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || "",
  BETTER_AUTH_URL:
    process.env.BETTER_AUTH_URL ||
    process.env.APP_URL ||
    "http://localhost:3000",

  // Upstash QStash
  QSTASH_URL: process.env.QSTASH_URL || "https://qstash.upstash.io",
  QSTASH_TOKEN: process.env.QSTASH_TOKEN || "",
  QSTASH_CURRENT_SIGNING_KEY: process.env.QSTASH_CURRENT_SIGNING_KEY || "",
  QSTASH_NEXT_SIGNING_KEY: process.env.QSTASH_NEXT_SIGNING_KEY || "",
  isLiveQStashConfigured: Boolean(
    process.env.QSTASH_TOKEN && !process.env.QSTASH_TOKEN.startsWith("mock_")
  ),

  // Resend Email
  RESEND_API_KEY: process.env.RESEND_API_KEY || "",
  EMAIL_FROM: process.env.EMAIL_FROM || "Job Tracker <onboarding@resend.dev>",
  isLiveResendConfigured: Boolean(
    process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.startsWith("re_mock")
  ),
};

export type Env = typeof env;

export default env;
