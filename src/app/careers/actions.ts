"use server";
import { z } from "zod";
import { site } from "@/content/site";
import { getJob } from "@/content/jobs";
import { deliverLead } from "@/lib/leads";

/** Largest resume accepted. Vercel caps a request at 4.5 MB, so this stays under it. */
const MAX_RESUME_BYTES = 4 * 1024 * 1024;
const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

const schema = z.object({
  job: z.string().trim().min(1),
  name: z.string().trim().min(2, "Tell us your name").max(120),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/, "Enter a valid phone number"),
  education: z.string().trim().min(2, "Your course and college").max(300),
  linkedin: z.union([z.literal(""), z.string().trim().url("Paste the full LinkedIn URL").max(300)]).optional(),
  message: z.string().trim().max(3000).optional(),
  source: z.string().max(200).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export type ApplyValues = { name?: string; email?: string; phone?: string; education?: string; linkedin?: string; message?: string };
export type ApplyState = {
  errors?: Record<string, string>;
  /** The application reached the inbox. */
  sent?: boolean;
  /** It could not be delivered: show the fallback email address. */
  failed?: boolean;
  values?: ApplyValues;
} | null;

export async function submitApplication(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const text = (k: string) => (typeof formData.get(k) === "string" ? (formData.get(k) as string) : "");
  const raw = Object.fromEntries(["job", "name", "email", "phone", "education", "linkedin", "message", "source", "website"].map((k) => [k, text(k)]));
  const values: ApplyValues = { name: raw.name, email: raw.email, phone: raw.phone, education: raw.education, linkedin: raw.linkedin, message: raw.message };

  const parsed = schema.safeParse(raw);
  const errors: Record<string, string> = {};
  if (!parsed.success) for (const issue of parsed.error.issues) errors[String(issue.path[0])] = issue.message;

  // the resume is optional; when given it must be a PDF or Word file under 4 MB
  const file = formData.get("resume");
  const resume = file instanceof File && file.size > 0 ? file : null;
  if (resume && !RESUME_TYPES[resume.type]) errors.resume = "Upload a PDF or Word document";
  else if (resume && resume.size > MAX_RESUME_BYTES) errors.resume = "Keep the file under 4 MB";

  if (!parsed.success || Object.keys(errors).length) return { errors, values };
  if (parsed.data.website) return { sent: true }; // honeypot hit

  const job = getJob(parsed.data.job);
  if (!job) return { errors: { job: "This role is no longer open" }, values };
  const { name, email, phone, education, linkedin, message, source } = parsed.data;

  try {
    const attachments = resume
      ? [{ filename: `${name.replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-") || "applicant"}-resume.${RESUME_TYPES[resume.type]}`, content: Buffer.from(await resume.arrayBuffer()).toString("base64") }]
      : undefined;
    const result = await deliverLead(
      {
        name, email,
        company: "Job application",
        type: `career:${job.slug}`,
        typeLabel: `Application: ${job.title}`,
        subject: `Job application: ${job.title} (${name})`,
        details: [["Phone", phone], ["Education", education], ...(linkedin ? [["LinkedIn", linkedin] as [string, string]] : [])],
        message: message || "(no note)",
        source,
        attachments,
      },
      {
        resendKey: process.env.RESEND_API_KEY,
        from: process.env.LEADS_FROM,
        to: process.env.LEADS_TO || site.contact.email,
        webhookUrl: process.env.CONTACT_WEBHOOK_URL,
        production: process.env.NODE_ENV === "production",
        resendUrl: process.env.RESEND_API_URL,
      },
    );
    const record = JSON.stringify({ job: job.slug, name, email, phone, education, linkedin, message, resume: resume?.name });
    if (!result.sheet.ok && !result.sheet.skipped) console.error("[application] sheet backup failed:", result.sheet.error);
    if (!result.delivered) {
      console.error("[application] NOT DELIVERED:", result.email.error ?? "no email configured", record);
      return { failed: true, values };
    }
    if (result.email.skipped) console.info("[application] (no email configured, development)", record);
    return { sent: true };
  } catch (e) {
    console.error("[application] NOT DELIVERED (unexpected error)", e, JSON.stringify({ job: job.slug, name, email }));
    return { failed: true, values };
  }
}
