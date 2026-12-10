"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, ChevronDown, MapPin } from "lucide-react";
import type { Job } from "@/content/jobs";
import { cn } from "@/lib/utils";

const ALL = "All";

/** Open roles with location, team and type filters; each row opens the role's page. */
export function RoleList({ jobs }: { jobs: Job[] }) {
  const options = (pick: (j: Job) => string) => [ALL, ...Array.from(new Set(jobs.map(pick))).sort()];
  const filters = [
    { key: "location", label: "Location", values: options((j) => j.location) },
    { key: "team", label: "Team", values: options((j) => j.team) },
    { key: "kind", label: "Type", values: options((j) => j.kind) },
  ] as const;
  const [sel, setSel] = useState<Record<string, string>>({ location: ALL, team: ALL, kind: ALL });
  const shown = useMemo(() => jobs.filter((j) => filters.every((f) => sel[f.key] === ALL || j[f.key] === sel[f.key])), [jobs, sel]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        {filters.map((f) => (
          <label key={f.key} className="block">
            <span className="kicker mb-1.5 block text-muted">{f.label}</span>
            <span className="relative block">
            <select
              value={sel[f.key]}
              onChange={(e) => setSel((s) => ({ ...s, [f.key]: e.target.value }))}
              className="w-full appearance-none rounded-xl border border-rule bg-paper px-4 py-3 pr-10 text-[0.95rem] text-fg outline-none focus:border-ember focus:ring-2 focus:ring-ember/20"
            >
              {f.values.map((v) => <option key={v} value={v}>{v === ALL ? `All ${f.label.toLowerCase()}s` : v}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            </span>
          </label>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "open role" : "open roles"}
      </p>

      {shown.length ? (
        <ul className="mt-3 divide-y divide-rule border-y border-rule">
          {shown.map((j) => (
            <li key={j.slug}>
              <Link href={`/careers/${j.slug}`} className="group grid gap-3 py-6 md:grid-cols-12 md:items-center md:gap-6">
                <div className="md:col-span-6">
                  <p className="font-display text-[1.2rem] font-bold text-fg transition-colors group-hover:text-ember-ink">{j.title}</p>
                  <p className="mt-1 text-[0.92rem] text-muted">{j.summary}</p>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9rem] text-fg-soft md:col-span-5">
                  <span>{j.team}</span>
                  <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-muted" aria-hidden />{j.location} · {j.workplace}</span>
                  <span className="inline-flex items-center gap-1.5"><Briefcase className="size-4 text-muted" aria-hidden />{j.kind}</span>
                </div>
                <span className={cn("inline-flex items-center gap-1.5 text-sm font-semibold text-ember-ink md:col-span-1 md:justify-self-end")}>
                  <span className="md:sr-only">View role</span>
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-rule-strong p-8 text-center text-muted">
          No open roles match these filters.{" "}
          <button type="button" className="link-u text-fg" onClick={() => setSel({ location: ALL, team: ALL, kind: ALL })}>Clear filters</button>
        </div>
      )}
    </div>
  );
}
