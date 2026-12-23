/**
 * The LeadStrategus blog: 130 editorial posts, first published between 2018
 * and 2024 and edited in December 2026. The posts live in blog/posts.json,
 * converted from the illustrated editorial Word file; images are in /public/blog.
 */
import data from "./blog/posts.json";

/** A run of text inside a paragraph: plain, bold, italic or a link. */
export type Run = { t: string; b?: 1; i?: 1; href?: string };
export type BlogImage = { src: string; w: number; h: number; alt: string };
export type BlogBlock =
  | { t: "p"; runs: Run[] }
  | { t: "h2" | "h3"; text: string }
  | { t: "ul" | "ol"; items: Run[][] }
  | ({ t: "img" } & BlogImage);

export type BlogPost = {
  n: number;
  slug: string;
  title: string;
  /** ISO date the post first went up. */
  published: string;
  /** "Lightly edited in December 2026." or "Updated in December 2026 with recent data." */
  note: string;
  topic: TopicSlug;
  description: string;
  cover: BlogImage | null;
  lead: Run[];
  facts: Run[][];
  body: BlogBlock[];
  faq: { q: string; a: Run[][] }[];
  cta: { title: string; body: Run[][] };
};

export type TopicSlug = "selling" | "sales-leadership" | "marketing" | "go-to-market" | "founders" | "stories";

export const topics: { slug: TopicSlug; name: string; blurb: string }[] = [
  { slug: "selling", name: "Selling", blurb: "Prospecting, conversations, trust and the habits that keep a pipeline moving." },
  { slug: "sales-leadership", name: "Sales leadership", blurb: "Planning, hiring, tools and incentives for people who run sales teams." },
  { slug: "marketing", name: "Marketing & demand", blurb: "Demand generation, events, social media and how marketing and sales work together." },
  { slug: "go-to-market", name: "Go-to-market", blurb: "Positioning, channels, new markets and taking a product to the right buyers." },
  { slug: "founders", name: "Founders", blurb: "What building a company teaches, and the judgement calls that come with it." },
  { slug: "stories", name: "Stories", blurb: "Lessons from founders and companies, in India and beyond." },
];

/** The month and year the whole collection was last edited. */
export const blogEdited = "2026-12-01";

export const posts = data as BlogPost[];

/** Newest first; posts sharing a date keep their editorial order. */
export const postsByDate = [...posts].sort((a, b) => b.published.localeCompare(a.published) || a.n - b.n);

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
export const getTopic = (slug: string) => topics.find((t) => t.slug === slug);

/** The first picture in a post, for cards and social previews. */
export const thumbOf = (p: BlogPost): BlogImage | undefined =>
  p.cover ?? (p.body.find((b) => b.t === "img") as BlogImage | undefined);

export const plainText = (runs: Run[]) => runs.map((r) => r.t).join("");

export function postText(p: BlogPost) {
  const parts = [plainText(p.lead), ...p.facts.map(plainText)];
  for (const b of p.body) {
    if (b.t === "p") parts.push(plainText(b.runs));
    else if (b.t === "h2" || b.t === "h3") parts.push(b.text);
    else if (b.t === "ul" || b.t === "ol") parts.push(...b.items.map(plainText));
  }
  for (const f of p.faq) parts.push(f.q, ...f.a.map(plainText));
  return parts.join(" ");
}

/** Same topic first, then nearest in time, never the post itself. */
export function relatedPosts(p: BlogPost, n = 3) {
  const t = Date.parse(p.published);
  return posts
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({ o, score: (o.topic === p.topic ? 0 : 1e13) + Math.abs(Date.parse(o.published) - t) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, n)
    .map((x) => x.o);
}
