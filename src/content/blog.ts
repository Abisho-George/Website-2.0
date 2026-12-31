/**
 * The LeadStrategus blog: 130 editorial posts, first published between 2018
 * and 2024 and edited in December 2026.
 *
 * blog/posts.json is generated from the blog implementation package (one
 * Markdown file per post, with YAML front matter that is the source of truth
 * for every SEO field). blog/schema.json holds each post's JSON-LD from the
 * same package, and blog/redirects.json the old WordPress addresses. Images
 * live in /public/images/blog/<slug>/.
 */
import data from "./blog/posts.json";
import schemaData from "./blog/schema.json";

/** A run of text inside a paragraph: plain, bold, italic or a link. */
export type Run = { t: string; b?: 1; i?: 1; href?: string };
export type BlogImage = { src: string; w: number; h: number; alt: string };
export type BlogBlock =
  | { t: "p" | "quote"; runs: Run[] }
  | { t: "h2" | "h3"; text: string }
  | { t: "ul" | "ol"; items: Run[][] }
  | ({ t: "img" } & BlogImage);

/**
 * Who wrote a post. Every post is credited to LeadStrategus for now; once the
 * team confirms who wrote each one, give the post an `author` (and an author
 * page) and the byline and BlogPosting switch to that Person.
 */
export type BlogAuthor = { name: string; jobTitle?: string; url?: string; sameAs?: string[] };

export type BlogPost = {
  n: number;
  slug: string;
  /** The H1, which is also the BlogPosting headline. */
  title: string;
  /** Canonical address on the www host. */
  url: string;
  /** ISO date the post first went up. */
  published: string;
  /** ISO date of the last real edit: drives dateModified, article:modified_time and the sitemap. */
  modified: string;
  /** "First published 27 May 2022. Lightly edited in December 2026." */
  dateLine: string;
  topic: TopicSlug;
  category: string;
  tags: string[];
  /** The one service page the post supports. */
  service: string;
  seoTitle: string;
  description: string;
  og: { title: string; description: string; image: string; imageAlt: string };
  featured: BlogImage;
  oldUrl: string;
  author?: BlogAuthor;
  cover: BlogImage | null;
  lead: Run[];
  facts: Run[][];
  body: BlogBlock[];
  faq: { q: string; a: Run[][] }[];
  cta: { title: string; body: Run[][] };
};

export type TopicSlug = "selling" | "sales-leadership" | "marketing-and-demand" | "go-to-market" | "founders" | "stories";

export type Topic = {
  slug: TopicSlug;
  name: string;
  /** One line for cards, the topic page header and its meta description. */
  blurb: string;
  /** The service page the topic links to. */
  service: string;
  /**
   * The topic page introduction, 150 to 300 words of original copy on what the
   * topic covers and how LeadStrategus helps.
   * TODO(LeadStrategus team): write the introduction for each topic. Until then
   * it is null and the page shows no introduction.
   */
  intro: string | null;
};

export const topics: Topic[] = [
  { slug: "selling", name: "Selling", service: "/practices/enablement", intro: null,
    blurb: "Prospecting, social selling, cold outreach and follow-up: practical writing for B2B salespeople on starting conversations and keeping them going." },
  { slug: "sales-leadership", name: "Sales leadership", service: "/practices/enablement", intro: null,
    blurb: "Hiring, commission, planning, enablement and CEO social selling: writing for the people who build and run B2B sales teams." },
  { slug: "marketing-and-demand", name: "Marketing & demand", service: "/practices/demand-generation", intro: null,
    blurb: "Demand generation, account-based marketing, events, webinars and lead quality: how B2B marketing creates pipeline that sales can close." },
  { slug: "go-to-market", name: "Go-to-market", service: "/practices/gtm-strategy", intro: null,
    blurb: "Go-to-market strategy, SaaS GTM, pricing and entering the US market: writing on taking a B2B product to the right buyers." },
  { slug: "founders", name: "Founders", service: "/practices/gtm-strategy", intro: null,
    blurb: "Founder-led sales and the lessons of building a company: what starting out teaches, and the judgement calls that come with it." },
  { slug: "stories", name: "Stories", service: "/practices/gtm-strategy", intro: null,
    blurb: "Lessons from founders and companies such as Zerodha, BigBasket, Microsoft and Tapzo, in India and beyond, told for B2B sellers." },
];

export const posts = data as BlogPost[];

/** Each post's JSON-LD (BlogPosting, BreadcrumbList, FAQPage), keyed by slug. */
export const postSchema = schemaData as Record<string, { "@context": string; "@graph": Record<string, unknown>[] }>;

/** The most recent real edit across the blog, for the index and topic pages. */
export const lastModified = (list: BlogPost[] = posts) => list.reduce((m, p) => (p.modified > m ? p.modified : m), "");

/** The <title>: the SEO title, with " | LeadStrategus" only when the whole still fits in about 60 characters. */
export const titleTag = (p: BlogPost) => (`${p.seoTitle} | LeadStrategus`.length <= 60 ? `${p.seoTitle} | LeadStrategus` : p.seoTitle);

/** Newest first; posts sharing a date keep their editorial order. */
export const postsByDate = [...posts].sort((a, b) => b.published.localeCompare(a.published) || a.n - b.n);

export const postsInTopic = (slug: string) => postsByDate.filter((p) => p.topic === slug);

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
export const getTopic = (slug: string) => topics.find((t) => t.slug === slug);

/** The featured image, for cards and social previews. */
export const thumbOf = (p: BlogPost): BlogImage => p.featured;

export const plainText = (runs: Run[]) => runs.map((r) => r.t).join("");

export function postText(p: BlogPost) {
  const parts = [plainText(p.lead), ...p.facts.map(plainText)];
  for (const b of p.body) {
    if (b.t === "p" || b.t === "quote") parts.push(plainText(b.runs));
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
