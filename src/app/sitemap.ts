import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { pagedGroups } from "@/content/practices";
import { useCases } from "@/content/use-cases";
import { jobs } from "@/content/jobs";
import { insights } from "@/content/insights";
import { posts, topics, postsInTopic, lastModified } from "@/content/blog";
import { services } from "@/content/services";

/**
 * Every indexable URL. Founders no longer have pages of their own; they live
 * on /about.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const u = (p: string, priority = 0.6, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({
    url: `${site.url}${p === "/" ? "" : p}` || site.url,
    lastModified: now,
    priority,
    changeFrequency,
  });
  return [
    u("/", 1, "weekly"), u("/services", 0.95, "weekly"), u("/lead-gen-ai-twin", 0.95, "weekly"), u("/practices", 0.85),
    u("/insights", 0.8, "weekly"), u("/faq", 0.7), u("/resources", 0.7), u("/use-cases", 0.8),
    u("/about", 0.7), u("/contact", 0.7), u("/book", 0.7), u("/careers", 0.4), u("/privacy", 0.2, "yearly"), u("/terms", 0.2, "yearly"),
    ...services.filter((s) => !s.href).map((s) => u(`/services/${s.slug}`, 0.85)),
    ...pagedGroups.map((g) => u(`/practices/${g.slug}`, 0.85)),
    ...useCases.map((x) => u(`/use-cases/${x.slug}`, 0.7)),
    ...jobs.map((j) => u(`/careers/${j.slug}`, 0.5, "weekly")),
    ...insights.map((i) => ({ ...u(`/insights/${i.slug}`, 0.6), lastModified: new Date(i.date) })),
    { ...u("/blog", 0.8, "weekly"), lastModified: new Date(lastModified()) },
    ...topics.map((t) => ({ ...u(`/blog/topic/${t.slug}`, 0.7, "weekly"), lastModified: new Date(lastModified(postsInTopic(t.slug))) })),
    // each post with its own last real edit
    ...posts.map((p) => ({ url: p.url, lastModified: new Date(p.modified), priority: 0.6, changeFrequency: "monthly" as const })),
  ];
}
