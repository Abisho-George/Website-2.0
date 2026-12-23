"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { smallSrc } from "@/lib/blog-images";

export type BlogCard = {
  slug: string;
  title: string;
  topic: string;
  topicName: string;
  published: string;
  description: string;
  mins: number;
  thumb?: { src: string; w: number; h: number; alt: string };
};

export function BlogIndex({ items, topics }: { items: BlogCard[]; topics: { slug: string; name: string; count: number }[] }) {
  const [topic, setTopic] = useState("all");
  const [q, setQ] = useState("");

  // a link such as /blog?topic=stories opens on that topic
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("topic");
    if (t && topics.some((x) => x.slug === t)) setTopic(t);
  }, [topics]);

  const pick = (t: string) => {
    setTopic(t);
    const url = new URL(window.location.href);
    if (t === "all") url.searchParams.delete("topic"); else url.searchParams.set("topic", t);
    window.history.replaceState(null, "", url);
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((p) =>
      (topic === "all" || p.topic === topic) &&
      (!needle || p.title.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle)),
    );
  }, [items, topic, q]);

  const chip = (on: boolean) =>
    cn(
      "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.9rem] font-medium transition-colors duration-[var(--dur-1)]",
      on ? "border-ink bg-ink text-white" : "border-rule-strong bg-paper text-fg-soft hover:border-ink hover:text-fg",
    );

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Filter by topic">
          <button type="button" className={chip(topic === "all")} aria-pressed={topic === "all"} onClick={() => pick("all")}>
            All <span className={cn("text-[0.78rem]", topic === "all" ? "text-white/70" : "text-dim")}>{items.length}</span>
          </button>
          {topics.map((t) => (
            <button key={t.slug} type="button" className={chip(topic === t.slug)} aria-pressed={topic === t.slug} onClick={() => pick(t.slug)}>
              {t.name} <span className={cn("text-[0.78rem]", topic === t.slug ? "text-white/70" : "text-dim")}>{t.count}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full lg:w-72">
          <span className="sr-only">Search the blog</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-dim" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles"
            className="h-11 w-full rounded-full border border-rule-strong bg-paper pl-10 pr-10 text-[0.95rem] text-fg outline-none placeholder:text-dim focus:border-ember focus:ring-2 focus:ring-ember/20"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-fg">
              <X className="size-4" />
            </button>
          )}
        </label>
      </div>

      <p className="kicker mt-6 text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-[var(--radius-lg)] border border-rule bg-paper p-10 text-center text-muted">
          Nothing matches that search. Try another word, or <button type="button" className="link-u text-fg" onClick={() => { setQ(""); pick("all"); }}>show every article</button>.
        </div>
      ) : (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <li key={p.slug}>
              <BlogCardView p={p} />
            </li>
          ))}
        </ul>
      )}

    </div>
  );
}

export function BlogCardView({ p, headingLevel = 3 }: { p: BlogCard; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={`/blog/${p.slug}`} className="card group flex h-full flex-col overflow-hidden">
      <div className="aspect-[16/9] overflow-hidden border-b border-rule bg-sand">
        {p.thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={smallSrc(p.thumb)} alt="" width={p.thumb.w} height={p.thumb.h} loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 ease-standard group-hover:scale-[1.03]" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="kicker text-muted"><span className="text-ember-ink">{p.topicName}</span> · {formatDate(p.published)}</div>
        <H className="mt-3 font-display text-[1.12rem] font-semibold leading-snug tracking-tight text-fg transition-colors group-hover:text-ember-ink">{p.title}</H>
        <p className="mt-2 line-clamp-3 text-[0.92rem] leading-relaxed text-muted">{p.description}</p>
        <div className="mt-auto flex items-center justify-between pt-5 text-[0.88rem]">
          <span className="text-dim">{p.mins} min read</span>
          <span className="inline-flex items-center gap-1 font-medium text-fg">Read <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
        </div>
      </div>
    </Link>
  );
}
