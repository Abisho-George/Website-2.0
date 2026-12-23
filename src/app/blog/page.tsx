import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { IndexScene } from "@/components/visual/IndexScene";
import { CTABand } from "@/components/site/Blocks";
import { BlogIndex, type BlogCard } from "@/components/site/BlogIndex";
import { smallSrc } from "@/lib/blog-images";
import { JsonLd } from "@/components/ui/JsonLd";
import { postsByDate, topics, getTopic, thumbOf, postText } from "@/content/blog";
import { buildMetadata, ids, pageJsonLd } from "@/lib/seo";
import { formatDate, readingTime } from "@/lib/utils";
import { site } from "@/content/site";

export const metadata = buildMetadata({
  title: "Blog: B2B sales, marketing and go-to-market",
  description: "Practical writing on B2B sales, demand generation, sales leadership and go-to-market from LeadStrategus, with lessons from founders in India and beyond.",
  path: "/blog",
});

const cards: BlogCard[] = postsByDate.map((p) => ({
  slug: p.slug,
  title: p.title,
  topic: p.topic,
  topicName: getTopic(p.topic)?.name ?? "",
  published: p.published,
  description: p.description,
  mins: readingTime(postText(p)),
  thumb: thumbOf(p),
}));

export default function BlogPage() {
  const [lead, ...rest] = cards;
  return (
    <>
      <JsonLd
        data={[
          pageJsonLd({ type: "CollectionPage", name: "Blog", description: metadata.description as string, path: "/blog" }),
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            "@id": `${site.url}/blog#blog`,
            name: "The LeadStrategus blog",
            url: `${site.url}/blog`,
            publisher: { "@id": ids.org },
            inLanguage: "en-IN",
            blogPost: postsByDate.map((p) => ({ "@type": "BlogPosting", "@id": `${p.url}#article`, headline: p.title, url: p.url, datePublished: p.published, dateModified: p.modified })),
          },
        ]}
      />
      <PageHero
        title={<>Notes from the <em>sales floor.</em></>}
        lede="Practical writing on selling, sales leadership, marketing and go-to-market, with stories from founders who built something. Each piece was edited in December 2026 so the advice and the numbers still hold."
        scene={<IndexScene mode="atlas" columns={topics.slice(0, 4).map((t) => ({ head: t.name, items: postsByDate.filter((p) => p.topic === t.slug).map((p) => p.title) }))} />}
      />

      <Section className="hero-next">
        <div className="eyebrow mb-6">Latest</div>
        <Link href={`/blog/${lead.slug}`} className="card group grid overflow-hidden md:grid-cols-12">
          <div className="aspect-[16/9] overflow-hidden border-b border-rule bg-sand md:col-span-7 md:aspect-auto md:border-b-0 md:border-r">
            {lead.thumb && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={lead.thumb.src} srcSet={`${smallSrc(lead.thumb)} 800w, ${lead.thumb.src} ${lead.thumb.w}w`} sizes="(min-width: 768px) 60vw, 100vw" alt="" width={lead.thumb.w} height={lead.thumb.h} className="size-full object-cover transition-transform duration-500 ease-standard group-hover:scale-[1.02]" />
            )}
          </div>
          <div className="flex flex-col justify-center p-6 md:col-span-5 md:p-10">
            <div className="kicker text-muted"><span className="text-ember-ink">{lead.topicName}</span> · {formatDate(lead.published)}</div>
            <h2 className="h3 mt-4 transition-colors group-hover:text-ember-ink">{lead.title}</h2>
            <p className="mt-3 text-[0.98rem] leading-relaxed text-muted">{lead.description}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 font-medium text-fg">Read the article <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
          </div>
        </Link>

        <h2 className="h3 mt-16 md:mt-20">Browse by topic</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <li key={t.slug}>
              <Link href={`/blog/topic/${t.slug}`} className="card group flex h-full flex-col p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-[1.15rem] font-semibold tracking-tight text-fg transition-colors group-hover:text-ember-ink">{t.name}</span>
                  <span className="kicker text-dim">{cards.filter((c) => c.topic === t.slug).length}</span>
                </div>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">{t.blurb}</p>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="h3 mt-16 md:mt-20">All articles</h2>
        <div className="mt-6">
          <BlogIndex items={rest} topics={topics.map((t) => ({ slug: t.slug, name: t.name, count: rest.filter((c) => c.topic === t.slug).length }))} />
        </div>
      </Section>

      <CTABand title={<>Rather talk it through than <em className="serif-em text-ember">read about it?</em></>} primary={{ label: "Book a strategy call", href: "/book" }} secondary={{ label: "Get in touch", href: "/contact" }} />
    </>
  );
}
