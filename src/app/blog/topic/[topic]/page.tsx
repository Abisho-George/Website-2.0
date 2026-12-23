import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumb, CTABand } from "@/components/site/Blocks";
import { BlogCardView } from "@/components/site/BlogIndex";
import { topics, getTopic, postsInTopic, thumbOf, postText } from "@/content/blog";
import { getGroup } from "@/content/practices";
import { site } from "@/content/site";
import { buildMetadata, ids, pageJsonLd } from "@/lib/seo";
import { readingTime } from "@/lib/utils";

/**
 * One page per blog topic, at /blog/topic/<slug>. The posts link here about
 * 270 times, so every topic has a page even before its introduction is
 * written: the introduction slot (topic.intro in content/blog.ts) is left for
 * the LeadStrategus team and renders only once it has copy.
 */
export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }) {
  const t = getTopic((await params).topic);
  if (!t) return {};
  return buildMetadata({ title: `${t.name}: articles from the LeadStrategus blog`, description: t.blurb, path: `/blog/topic/${t.slug}` });
}

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const t = getTopic((await params).topic);
  if (!t) notFound();
  const list = postsInTopic(t.slug);
  const service = getGroup(t.service.replace(/^\/practices\//, ""));
  const path = `/blog/topic/${t.slug}`;

  return (
    <>
      <JsonLd
        data={[
          ...pageJsonLd({
            type: "CollectionPage",
            name: t.name,
            description: t.blurb,
            path,
            crumbs: [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: t.name, path }],
          }),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "@id": `${site.url}${path}#list`,
            name: `${t.name} articles`,
            numberOfItems: list.length,
            itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: p.url, name: p.title })),
            isPartOf: { "@id": ids.blog },
          },
        ]}
      />
      <PageHero
        eyebrow={<Breadcrumb items={[{ label: "Blog", href: "/blog" }, { label: t.name, href: path }]} />}
        title={t.name}
        lede={t.blurb}
      />

      <Section className="hero-next">
        {t.intro && (
          <div className="prose-ls mb-14 max-w-3xl">
            {t.intro.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
          </div>
        )}

        <div className="flex flex-col gap-4 border-y border-rule py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="kicker text-muted">{list.length} articles</p>
          {service && (
            <Link href={t.service} className="group inline-flex items-center gap-1.5 font-medium text-fg hover:text-ember-ink">
              How we help: {service.name} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          )}
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.slug}>
              <BlogCardView p={{ slug: p.slug, title: p.title, topic: p.topic, topicName: t.name, published: p.published, description: p.description, mins: readingTime(postText(p)), thumb: thumbOf(p) }} />
            </li>
          ))}
        </ul>

        <nav aria-label="Other topics" className="mt-16 border-t border-rule pt-8">
          <div className="kicker text-muted">Other topics</div>
          <ul className="mt-4 flex flex-wrap gap-2">
            <li><Link href="/blog" className="inline-flex h-10 items-center rounded-full border border-rule-strong px-4 text-[0.9rem] font-medium text-fg-soft hover:border-ink hover:text-fg">All articles</Link></li>
            {topics.filter((o) => o.slug !== t.slug).map((o) => (
              <li key={o.slug}><Link href={`/blog/topic/${o.slug}`} className="inline-flex h-10 items-center rounded-full border border-rule-strong px-4 text-[0.9rem] font-medium text-fg-soft hover:border-ink hover:text-fg">{o.name}</Link></li>
            ))}
          </ul>
        </nav>
      </Section>

      <CTABand title={<>Rather talk it through than <em className="serif-em text-ember">read about it?</em></>} primary={{ label: "Book a strategy call", href: "/book" }} secondary={{ label: "Get in touch", href: "/contact" }} />
    </>
  );
}
