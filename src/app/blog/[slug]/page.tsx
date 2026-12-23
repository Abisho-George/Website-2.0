import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { JsonLd } from "@/components/ui/JsonLd";
import { Button } from "@/components/ui/Button";
import { Breadcrumb } from "@/components/site/Blocks";
import { BlogBody, BlogFigure, Runs } from "@/components/site/BlogRich";
import { BlogCardView } from "@/components/site/BlogIndex";
import type { Metadata } from "next";
import { posts, getPost, getTopic, relatedPosts, thumbOf, postText, postSchema, titleTag, type BlogPost } from "@/content/blog";
import { getGroup } from "@/content/practices";
import { site } from "@/content/site";
import { ids } from "@/lib/seo";
import { formatDate, readingTime } from "@/lib/utils";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

const abs = (src: string) => (src.startsWith("http") ? src : `${site.url}${src}`);

/** Head tags from the post's front matter: no meta keywords, by design. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return {};
  const title = titleTag(p);
  const image = { url: abs(p.og.image), width: p.featured.w, height: p.featured.h, alt: p.og.imageAlt };
  return {
    title: { absolute: title },
    description: p.description,
    alternates: { canonical: p.url },
    authors: [{ name: p.author?.name ?? site.name, url: p.author?.url ?? `${site.url}/about` }],
    openGraph: {
      type: "article",
      title: p.og.title,
      description: p.og.description,
      url: p.url,
      siteName: site.name,
      locale: "en_IN",
      images: [image],
      publishedTime: p.published,
      modifiedTime: p.modified,
      section: p.category,
      tags: p.tags,
    },
    twitter: { card: "summary_large_image", title: p.og.title, description: p.og.description, images: [image] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  };
}

/**
 * The post's JSON-LD from the implementation package, kept as supplied, with
 * dateModified held to the real last edit. A named author, once there is one,
 * replaces the organisation.
 */
function jsonLdFor(p: BlogPost) {
  const base = postSchema[p.slug];
  return {
    ...base,
    "@graph": base["@graph"].map((node) =>
      node["@type"] === "BlogPosting"
        ? {
            ...node,
            dateModified: p.modified,
            ...(p.author
              ? { author: { "@type": "Person", name: p.author.name, jobTitle: p.author.jobTitle, url: p.author.url, sameAs: p.author.sameAs, worksFor: { "@id": ids.org } } }
              : {}),
          }
        : node,
    ),
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const topic = getTopic(p.topic);
  const path = `/blog/${p.slug}`;
  const mins = readingTime(postText(p));
  const related = relatedPosts(p, 3);
  const service = getGroup(p.service.replace(/^\/practices\//, ""));
  const byline = p.author?.name ?? site.name;

  return (
    <>
      <JsonLd data={jsonLdFor(p)} />
      <article>
        <header className="bg-paper pt-[var(--nav-h)]">
          <div className="container-x pb-8 pt-10 md:pb-10 md:pt-14">
            <div className="mx-auto max-w-3xl">
              <Breadcrumb items={[{ label: "Blog", href: "/blog" }, { label: topic?.name ?? "", href: `/blog/topic/${p.topic}` }]} />
              <h1 className="display mt-8 text-[2.1rem] leading-[1.08] md:text-[3.1rem] balance">{p.title}</h1>
              <div className="kicker mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-rule py-4 text-muted">
                <span>By <Link href={p.author?.url ?? "/about"} className="text-fg hover:text-ember-ink" rel="author">{byline}</Link></span>
                <span>Last updated <time dateTime={p.modified}>{formatDate(p.modified)}</time></span>
                <Link href={`/blog/topic/${p.topic}`} className="text-ember-ink hover:underline">{topic?.name}</Link>
                <span>{mins} min read</span>
              </div>
              <p className="mt-4 text-[0.92rem] italic text-muted">{p.dateLine}</p>
            </div>
          </div>
        </header>

        <Section className="!pt-0">
          <div className="mx-auto max-w-3xl">
            {p.cover && <div className="mb-10"><BlogFigure img={p.cover} priority /></div>}

            <p className="text-[1.1rem] leading-[1.6] text-fg md:text-[1.3rem] [&_strong]:font-semibold"><Runs runs={p.lead} /></p>

            {p.facts.length > 0 && (
              <aside aria-label="Key facts" className="mt-8 rounded-[var(--radius-lg)] border border-rule bg-sand p-6 md:p-7">
                <div className="kicker text-ember-ink">Key facts</div>
                <ul className="blog-facts mt-4 space-y-3 text-[0.98rem] leading-relaxed text-fg-soft">
                  {p.facts.map((f, i) => <li key={i}><Runs runs={f} /></li>)}
                </ul>
              </aside>
            )}

            <div className="mt-10"><BlogBody blocks={p.body} eagerFirst={!p.cover} /></div>

            {p.faq.length > 0 && (
              <section aria-labelledby="faq" className="mt-16">
                <h2 id="faq" className="font-display text-[1.65rem] font-semibold tracking-tight text-fg">Frequently asked questions</h2>
                <div className="mt-6 divide-y divide-rule border-y border-rule">
                  {p.faq.map((f, i) => (
                    <details key={i} className="group py-1">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 font-display text-[1.08rem] font-semibold tracking-tight text-fg [&::-webkit-details-marker]:hidden">
                        <h3>{f.q}</h3>
                        <ChevronDown className="mt-1 size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <div className="prose-ls blog-prose pb-5">{f.a.map((a, k) => <p key={k}><Runs runs={a} /></p>)}</div>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <aside className="mt-16 rounded-[var(--radius-lg)] bg-ink p-7 text-white md:p-10">
              <div className="kicker text-white/60">Work with LeadStrategus</div>
              <h2 className="mt-3 font-display text-[1.6rem] font-semibold leading-tight tracking-tight md:text-[1.9rem]">{p.cta.title}</h2>
              {p.cta.body.map((b, i) => (
                <p key={i} className="mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-white/80 [&_a]:text-white [&_a]:underline [&_a]:decoration-white/40 [&_a]:underline-offset-4 hover:[&_a]:decoration-white"><Runs runs={b} /></p>
              ))}
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/contact" size="lg">Get in touch</Button>
                <Link href="/book" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 font-medium text-white transition-colors hover:border-white">Book a strategy call</Link>
              </div>
              {service && (
                <p className="mt-6 text-[0.95rem] text-white/70">
                  How we help: <Link href={p.service} className="text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">{service.name}</Link>
                </p>
              )}
            </aside>
          </div>
        </Section>
      </article>

      {related.length > 0 && (
        <Section band="sand" pad="tight">
          <div className="flex items-end justify-between gap-6">
            <h2 className="h3">More on {topic?.name.toLowerCase()}</h2>
            <Link href={`/blog/topic/${p.topic}`} className="hidden items-center gap-1 text-[0.95rem] font-medium text-fg hover:text-ember-ink sm:inline-flex">All {topic?.name.toLowerCase()} articles <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <BlogCardView p={{ slug: r.slug, title: r.title, topic: r.topic, topicName: getTopic(r.topic)?.name ?? "", published: r.published, description: r.description, mins: readingTime(postText(r)), thumb: thumbOf(r) }} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
