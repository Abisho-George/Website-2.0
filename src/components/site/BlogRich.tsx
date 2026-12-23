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
export function BlogFigure({ img, priority = false, high = priority }: { img: BlogImage; priority?: boolean; high?: boolean }) {
  return (
    <figure className="blog-figure">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img.src}
        srcSet={srcSetOf(img)}
        sizes="(min-width: 800px) 768px, calc(100vw - 40px)"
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

/** `eagerFirst`: the post has no cover, so its first body image is the first image on the page and is not lazy-loaded. */
export function BlogBody({ blocks, eagerFirst = false }: { blocks: BlogBlock[]; eagerFirst?: boolean }) {
  const first = eagerFirst ? blocks.findIndex((b) => b.t === "img") : -1;
  return (
    <div className="prose-ls blog-prose">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p": return <p key={i}><Runs runs={b.runs} /></p>;
          case "h2": return <h2 key={i}>{b.text}</h2>;
          case "h3": return <h3 key={i}>{b.text}</h3>;
          case "ul": return <ul key={i}>{b.items.map((it, k) => <li key={k}><Runs runs={it} /></li>)}</ul>;
          case "ol": return <ol key={i}>{b.items.map((it, k) => <li key={k}><Runs runs={it} /></li>)}</ol>;
          case "img": return <BlogFigure key={i} img={b} priority={i === first} high={false} />;
        }
      })}
    </div>
  );
}
