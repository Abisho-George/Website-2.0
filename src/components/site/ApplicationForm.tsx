"use client";
import { useActionState, useState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, Paperclip } from "lucide-react";
import { submitApplication, type ApplyState, type ApplyValues } from "@/app/careers/actions";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const field = "w-full rounded-xl border border-rule bg-paper px-4 py-3 text-[0.95rem] text-fg placeholder:text-dim outline-none transition-colors focus:border-ember focus:ring-2 focus:ring-ember/20";
const label = "kicker mb-2 block text-fg-soft";

/**
 * A job application: the same delivery as the contact form (the company
 * inbox through Resend, a Google Sheet copy), with the resume attached to the
 * email. Success is shown in place; a failure keeps what was typed and offers
 * the inbox address instead.
 */
export function ApplicationForm({ job, jobTitle }: { job: string; jobTitle: string }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, null);
  const [fileName, setFileName] = useState("");
  const pathname = usePathname();
  const err = (k: string) => state?.errors?.[k];
  const v = state?.values ?? {};

  if (state?.sent) {
    return (
      <div role="status" className="rounded-[var(--radius-lg)] border border-rule bg-paper p-6 md:p-8">
        <CheckCircle2 className="size-8 text-ember" aria-hidden />
        <p className="h3 mt-4">Application received.</p>
        <p className="mt-2 text-fg-soft">Thanks for applying for the {jobTitle}. We read every application and will reply by email if your profile is a fit.</p>
      </div>
    );
  }

  const input = (name: keyof ApplyValues, text: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className={label} htmlFor={`apply-${name}`}>{text}</label>
      <input id={`apply-${name}`} name={name} defaultValue={v[name]} className={cn(field, err(name) && "border-ember")} {...props} />
      {err(name) && <p className="mt-1.5 text-xs text-ember-ink">{err(name)}</p>}
    </div>
  );

  return (
    <form action={action} className="space-y-5" noValidate encType="multipart/form-data">
      <input type="hidden" name="job" value={job} />
      <div className="grid gap-5 sm:grid-cols-2">
        {input("name", "Full name", { placeholder: "Your name", autoComplete: "name" })}
        {input("email", "Email", { type: "email", placeholder: "you@example.com", autoComplete: "email" })}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {input("phone", "Phone", { type: "tel", placeholder: "+91 XXXXX XXXXX", autoComplete: "tel" })}
        {input("education", "Course and college", { placeholder: "e.g. MBA Marketing, Christ University" })}
      </div>
      {input("linkedin", "LinkedIn profile (optional)", { type: "url", placeholder: "https://www.linkedin.com/in/…" })}
      <div>
        <label className={label} htmlFor="apply-message">Why this role? (optional)</label>
        <textarea id="apply-message" name="message" rows={4} defaultValue={v.message} className={cn(field, "resize-y")} placeholder="A few lines about you, and when you can start." />
      </div>
      <div>
        <span className={label}>Resume (optional)</span>
        <label htmlFor="apply-resume" className={cn("flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 text-[0.95rem] transition-colors hover:border-ember", err("resume") ? "border-ember" : "border-rule-strong")}>
          <Paperclip className="size-5 shrink-0 text-ember" aria-hidden />
          <span className={fileName ? "text-fg" : "text-dim"}>{fileName || "Attach your resume: PDF or Word, up to 4 MB"}</span>
        </label>
        <input
          id="apply-resume"
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          onChange={(e) => setFileName(e.currentTarget.files?.[0]?.name ?? "")}
        />
        {err("resume") && <p className="mt-1.5 text-xs text-ember-ink">{err("resume")}</p>}
        {state?.errors && fileName && <p className="mt-1.5 text-xs text-dim">Please attach the file again before resending.</p>}
      </div>
      <input type="hidden" name="source" value={pathname} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state?.failed && (
        <div role="alert" className="rounded-xl border border-ember/40 bg-ember-wash p-4 text-sm leading-relaxed text-fg">
          <p className="font-medium text-ember-ink">We could not send your application just now.</p>
          <p className="mt-1 text-fg-soft">
            Your details are still in the form. Please try again in a few minutes, or email your resume to{" "}
            <a href={`mailto:${site.contact.email}?subject=${encodeURIComponent(`Application: ${jobTitle}`)}`} className="link-u font-medium text-ember-ink">{site.contact.email}</a>.
          </p>
        </div>
      )}
      <div className="pt-1">
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Sending…" : "Submit application"}</Button>
      </div>
    </form>
  );
}
