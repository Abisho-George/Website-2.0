import Link from "next/link";
import type { BlogBlock, BlogImage, Run } from "@/content/blog";
import { srcSetOf } from "@/lib/blog-images";

/** One paragraph's worth of runs: bold, italic and links, nothing else. */
export function Runs({ runs }: { runs: Run[] }) {
  return (
    <>
      {runs.map((r, i) => {
        let node: React.ReactNode = r.t;
        if (r.i) node = <em>{node}</em>;
        if (r.b) node = <strong>{node}</strong>;
        if (r.href) {
          node = r.href.startsWith("/") ? (
            <Link href={r.href}>{node}</Link>
          ) : (
            <a href={r.href} target="_blank" rel="noopener noreferrer">{node}</a>
          );
        }
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

/** `priority`: not lazy-loaded; `high` also asks the browser to fetch it first (for a cover above the fold). */
export function BlogFigure({ img, priority = false, high = priority, sizes = "(min-width: 800px) 720px, calc(100vw - 40px)" }: { img: BlogImage; priority?: boolean; high?: boolean; sizes?: string }) {
  return (
    <figure className="blog-figure">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img.src}
        srcSet={srcSetOf(img)}
        sizes={sizes}
        alt={img.alt}
        width={img.w}
        height={img.h}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={high ? "high" : undefined}
        decoding="async"
      />
    </figure>
  );
}

/** Anchor ids for the post's h2s, in order, unique within the post. */
export function headingIds(blocks: BlogBlock[]) {
  const seen = new Map<string, number>();
  return blocks.flatMap((b) => {
    if (b.t !== "h2") return [];
    const base = b.text.toLowerCase().replace(/[\u2018\u2019']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return [{ id: n ? `${base}-${n + 1}` : base, text: b.text }];
  });
}

/**
 * `eagerFirst`: the first body image is the first image on the page and is not lazy-loaded.
 * `skipSrc`: an image already shown as the post's header image, not repeated in the body.
 */
export function BlogBody({ blocks, eagerFirst = false, skipSrc }: { blocks: BlogBlock[]; eagerFirst?: boolean; skipSrc?: string }) {
  const first = eagerFirst ? blocks.findIndex((b) => b.t === "img" && b.src !== skipSrc) : -1;
  const ids = headingIds(blocks);
  let h = 0;
  return (
    <div className="prose-ls blog-prose">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p": return <p key={i}><Runs runs={b.runs} /></p>;
          case "quote": return <blockquote key={i} className="blog-quote"><p><Runs runs={b.runs} /></p></blockquote>;
          case "h2": return <h2 key={i} id={ids[h++].id}>{b.text}</h2>;
          case "h3": return <h3 key={i}>{b.text}</h3>;
          case "ul": return <ul key={i}>{b.items.map((it, k) => <li key={k}><Runs runs={it} /></li>)}</ul>;
          case "ol": return <ol key={i}>{b.items.map((it, k) => <li key={k}><Runs runs={it} /></li>)}</ol>;
          case "img": return b.src === skipSrc ? null : <BlogFigure key={i} img={b} priority={i === first} high={false} />;
        }
      })}
    </div>
  );
}
