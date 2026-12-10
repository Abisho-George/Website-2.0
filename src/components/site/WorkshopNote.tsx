import { ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/** A short note on the GTM Engineering Workshop with a link to its page on leadstrategus.ai. */
export function WorkshopNote({ className }: { className?: string }) {
  const w = site.workshop;
  return (
    <div className={cn("rounded-[var(--radius-lg)] border border-rule bg-paper p-5 md:p-6", className)}>
      <p className="text-[0.98rem] leading-relaxed text-fg-soft">
        <strong className="font-semibold text-fg">{w.name}</strong>: {w.summary}
      </p>
      <a href={w.url} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ember-ink hover:underline">
        {w.linkText} <ArrowUpRight className="size-4" aria-hidden />
      </a>
    </div>
  );
}
