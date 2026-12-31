"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Linkedin, Mail } from "lucide-react";

/** A thin bar under the nav that fills as the reader moves through the article. */
export function ReadingProgress({ target = "post-body" }: { target?: string }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const done = Math.min(Math.max(-r.top + window.innerHeight * 0.25, 0), Math.max(total, 1));
      setPct(total > 0 ? (done / total) * 100 : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [target]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-[var(--nav-h)] z-40 h-[3px]">
      <div className="h-full origin-left bg-ember" style={{ transform: `scaleX(${pct / 100})` }} />
    </div>
  );
}

/** Share links that work without JavaScript, plus a copy-link button. */
export function ShareBar({ url, title, vertical = false }: { url: string; title: string; vertical?: boolean }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const btn = "inline-flex size-10 items-center justify-center rounded-full border border-rule bg-paper text-fg-soft transition-colors hover:border-fg hover:text-fg";
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked: nothing to do */ }
  };
  return (
    <div className={`flex items-center gap-2 ${vertical ? "flex-col" : ""}`}>
      <a className={btn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><Linkedin className="size-4" aria-hidden /></a>
      <a className={btn} href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
        <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
      </a>
      <a className={btn} href={`mailto:?subject=${t}&body=${u}`} aria-label="Share by email"><Mail className="size-4" aria-hidden /></a>
      <button type="button" className={btn} onClick={copy} aria-label={copied ? "Link copied" : "Copy link"}>
        {copied ? <Check className="size-4 text-ember-ink" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
      </button>
    </div>
  );
}

/** "In this article": highlights the section being read. */
export function Toc({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      let cur = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.3) cur = el.id;
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);
  return (
    <nav aria-label="In this article">
      <div className="kicker text-muted">In this article</div>
      <ol className="mt-4 space-y-0.5 border-l border-rule">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={`-ml-px block border-l-2 py-1.5 pl-4 text-[0.88rem] leading-snug transition-colors ${active === i.id ? "border-ember text-fg" : "border-transparent text-muted hover:text-fg"}`}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
