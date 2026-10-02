import { z } from "zod";

/**
 * Valid job application statuses
 */
export const JobStatusEnum = z.enum([
  "saved",
  "Saved",
  "applied",
  "Applied",
  "screen",
  "Screen",
  "interviewing",
  "Interviewing",
  "offer",
  "Offer",
  "rejected",
  "Rejected",
  "wishlist",
]);

/**
 * Schema for creating a job application from the web app
 */
export const createJobApplicationSchema = z.object({
  company: z
    .string()
    .trim()
    .min(1, "Company name cannot be empty")
    .max(150, "Company name cannot exceed 150 characters"),
  position: z
    .string()
    .trim()
    .min(1, "Job title/position cannot be empty")
    .max(150, "Position cannot exceed 150 characters"),
  columnId: z
    .string()
    .min(1, "Column ID is required"),
  boardId: z
    .string()
    .min(1, "Board ID is required"),
  location: z.string().trim().max(150, "Location cannot exceed 150 characters").optional().default(""),
  salary: z.string().trim().max(100, "Salary cannot exceed 100 characters").optional().default(""),
  jobUrl: z
    .string()
    .trim()
    .refine(
      (val) => !val || val === "" || /^https?:\/\/.+/i.test(val),
      "Please enter a valid URL starting with http:// or https://"
    )
    .optional()
    .default(""),
  notes: z.string().trim().max(5000, "Notes cannot exceed 5000 characters").optional().default(""),
  tags: z
    .union([
      z.array(z.string().trim()),
      z.string().transform((val) =>
        val
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      ),
    ])
    .optional()
    .default([]),
  description: z.string().trim().optional().default(""),
  status: z.string().optional().default("Applied"),
  interviewDate: z
    .union([z.date(), z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (!val) return undefined;
      const d = new Date(val);
      return isNaN(d.getTime()) ? undefined : d;
    })
    .optional(),
});

export type CreateJobApplicationInput = z.infer<typeof createJobApplicationSchema>;

/**
 * Schema for updating a job application
 */
export const updateJobApplicationSchema = z.object({
  company: z.string().trim().min(1, "Company cannot be empty").optional(),
  position: z.string().trim().min(1, "Position cannot be empty").optional(),
  location: z.string().trim().optional(),
  salary: z.string().trim().optional(),
  jobUrl: z
    .string()
    .trim()
    .refine(
      (val) => !val || val === "" || /^https?:\/\/.+/i.test(val),
      "Please enter a valid URL starting with http:// or https://"
    )
    .optional(),
  notes: z.string().trim().optional(),
  tags: z
    .union([
      z.array(z.string().trim()),
      z.string().transform((val) =>
        val
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      ),
    ])
    .optional(),
  description: z.string().trim().optional(),
  status: z.string().optional(),
  columnId: z.string().optional(),
  order: z.number().optional(),
  interviewDate: z
    .union([z.date(), z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (!val) return undefined;
      const d = new Date(val);
      return isNaN(d.getTime()) ? undefined : d;
    })
    .optional(),
});

export type UpdateJobApplicationInput = z.infer<typeof updateJobApplicationSchema>;

/**
 * Schema for jobs sent via the Chrome extension API
 */
export const extensionJobSchema = z.object({
  company: z
    .string()
    .trim()
    .min(1, "Company name cannot be empty"),
  position: z
    .string()
    .trim()
    .min(1, "Position title cannot be empty"),
  location: z.string().trim().optional().default(""),
  salary: z.string().trim().optional().default(""),
  jobUrl: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
  tags: z
    .union([
      z.array(z.string().trim()),
      z.string().transform((val) =>
        val
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      ),
    ])
    .optional()
    .default([]),
  columnId: z.string().optional(),
  boardId: z.string().optional(),
  status: z.string().optional(),
  description: z.string().optional().default(""),
});

export type ExtensionJobInput = z.infer<typeof extensionJobSchema>;
