import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { JsonLd } from "@/components/ui/JsonLd";
import { Button } from "@/components/ui/Button";
import { Breadcrumb } from "@/components/site/Blocks";
import { BlogBody, BlogFigure, Runs, headingIds } from "@/components/site/BlogRich";
import { ReadingProgress, ShareBar, Toc } from "@/components/site/BlogTools";
import { BlogCardView } from "@/components/site/BlogIndex";
import type { Metadata } from "next";
import { posts, getPost, getTopic, relatedPosts, thumbOf, postText, postSchema, titleTag, type BlogPost } from "@/content/blog";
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
  // a 1200 x 630 JPEG made from the featured image (name-og.jpg), the size social cards expect
  const image = { url: abs(p.og.image), width: 1200, height: 630, alt: p.og.imageAlt };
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
  const byline = p.author?.name ?? site.name;
  // "Lightly edited in December 2026" or "Updated in December 2026 with recent data", from the date line
  const note = p.dateLine.replace(/^First published [^.]+\.\s*/, "").replace(/\.$/, "");

  const toc = headingIds(p.body);
  const hero = p.cover ?? p.featured;
  const url = p.url;

  return (
    <>
      <JsonLd data={jsonLdFor(p)} />
      <ReadingProgress />
      <article className="bg-paper">
        <header className="pt-[var(--nav-h)]">
          <div className="container-x pt-10 md:pt-16">
            <div className="mx-auto max-w-[760px] text-center">
              <div className="flex justify-center"><Breadcrumb items={[{ label: "Blog", href: "/blog" }, { label: topic?.name ?? "", href: `/blog/topic/${p.topic}` }]} /></div>
              <h1 className="display mx-auto mt-6 text-[2.15rem] leading-[1.08] md:mt-8 md:text-[3.25rem] balance">{p.title}</h1>
              {/* byline and dates: E-E-A-T signals for search and answer engines */}
              <div className="mt-8 flex items-center justify-center gap-3 text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/mark-sm.png" alt="LeadStrategus logo" width={44} height={44} loading="eager" className="size-11 rounded-full border border-rule bg-white p-1.5" />
                <div className="text-[0.92rem] leading-snug">
                  <div className="font-medium text-fg">By <span>{byline}</span></div>
                  <div className="text-muted">
                    <time dateTime={p.published}>{formatDate(p.published)}</time> · {mins} min read
                  </div>
                </div>
              </div>
            </div>
          </div>
          {hero && (
            <div className="container-x mt-10 md:mt-14">
              <div className="blog-hero mx-auto max-w-[1000px]"><BlogFigure img={hero} priority sizes="(min-width: 1080px) 1000px, calc(100vw - 40px)" /></div>
            </div>
          )}
        </header>

        <div className="container-x pb-20 pt-10 md:pb-28 md:pt-14">
          <div className="mx-auto grid max-w-[1100px] gap-10 xl:max-w-[1240px] xl:grid-cols-[220px_minmax(0,720px)_220px] xl:justify-between">
            <aside className="hidden xl:block">
              <div className="sticky top-[calc(var(--nav-h)+40px)] space-y-10">
                {toc.length > 1 && <Toc items={toc} />}
                <div>
                  <div className="kicker text-muted">Share</div>
                  <div className="mt-4"><ShareBar url={url} title={p.title} /></div>
                </div>
              </div>
            </aside>

            <div id="post-body" className="mx-auto w-full max-w-[720px] min-w-0">
              <div className="kicker flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-rule pb-4 text-muted">
                <span>First published {formatDate(p.published)}</span>
                <span>{note}</span>
                <span>Last updated <time dateTime={p.modified}>{formatDate(p.modified)}</time></span>
              </div>

              <p className="blog-lead mt-8 [&_strong]:font-semibold"><Runs runs={p.lead} /></p>

              {p.facts.length > 0 && (
                <aside aria-label="Key facts" className="mt-9 border-l-[3px] border-ember bg-sand px-6 py-5 md:px-7 md:py-6">
                  <div className="kicker text-ember-ink">Key facts</div>
                  <ul className="blog-facts mt-3 space-y-2.5 text-[1rem] leading-relaxed text-fg-soft">
                    {p.facts.map((f, i) => <li key={i}><Runs runs={f} /></li>)}
                  </ul>
                </aside>
              )}

              <div className="blog-article mt-10"><BlogBody blocks={p.body} skipSrc={p.cover ? undefined : hero?.src} /></div>

              {p.faq.length > 0 && (
                <section aria-labelledby="faq" className="mt-16">
                  <h2 id="faq" className="font-display text-[1.7rem] font-semibold tracking-tight text-fg">Frequently asked questions</h2>
                  <div className="mt-6 divide-y divide-rule border-y border-rule">
                    {p.faq.map((f, i) => (
                      <details key={i} className="group py-1">
                        <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 font-display text-[1.08rem] font-semibold tracking-tight text-fg [&::-webkit-details-marker]:hidden">
                          <h3>{f.q}</h3>
                          <ChevronDown className="mt-1 size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
                        </summary>
                        <div className="prose-ls blog-prose blog-article pb-5">{f.a.map((a, k) => <p key={k}><Runs runs={a} /></p>)}</div>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {p.tags.length > 0 && (
                <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2">
                  {p.tags.map((t) => <li key={t} className="rounded-full border border-rule px-3.5 py-1.5 text-[0.85rem] text-fg-soft">{t}</li>)}
                </ul>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-rule py-5">
                <span className="kicker text-muted">Share this article</span>
                <ShareBar url={url} title={p.title} />
              </div>

              <div className="mt-10 flex gap-5 rounded-[var(--radius-lg)] border border-rule p-6 md:p-7">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/mark-sm.png" alt="LeadStrategus logo" width={56} height={56} loading="lazy" className="size-14 shrink-0 rounded-full border border-rule bg-white p-2" />
                <div>
                  <div className="kicker text-muted">Written by</div>
                  <div className="mt-1 font-display text-[1.2rem] font-semibold tracking-tight text-fg">{byline}</div>
                  <p className="mt-2 text-[0.96rem] leading-relaxed text-muted">{site.description}</p>
                  <Link href="/about" className="mt-3 inline-flex items-center gap-1 text-[0.92rem] font-medium text-fg hover:text-ember-ink">About LeadStrategus <ArrowRight className="size-4" aria-hidden /></Link>
                </div>
              </div>

              <aside className="mt-10 rounded-[var(--radius-lg)] bg-ink p-7 text-white md:p-10">
                <div className="kicker text-white/60">Work with LeadStrategus</div>
                <h2 className="mt-3 font-display text-[1.6rem] font-semibold leading-tight tracking-tight md:text-[1.9rem]">{p.cta.title}</h2>
                {p.cta.body.map((b, i) => (
                  <p key={i} className="mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-white/80 [&_a]:text-white [&_a]:underline [&_a]:decoration-white/40 [&_a]:underline-offset-4 hover:[&_a]:decoration-white"><Runs runs={b} /></p>
                ))}
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button href="/contact" size="lg">Get in touch</Button>
                  <Link href="/book" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 font-medium text-white transition-colors hover:border-white">Book a strategy call</Link>
                </div>
              </aside>
            </div>

            <div className="hidden xl:block" aria-hidden />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <Section band="sand" pad="tight">
          <div className="flex items-end justify-between gap-6">
            <h2 className="h3">Keep reading</h2>
            <Link href={`/blog/topic/${p.topic}`} className="hidden items-center gap-1 text-[0.95rem] font-medium text-fg hover:text-ember-ink sm:inline-flex">More on {topic?.name.toLowerCase()} <ArrowRight className="size-4" aria-hidden /></Link>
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
