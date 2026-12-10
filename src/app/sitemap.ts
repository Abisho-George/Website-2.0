import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { pagedGroups } from "@/content/practices";
import { useCases } from "@/content/use-cases";
import { jobs } from "@/content/jobs";
import { insights } from "@/content/insights";
import { services } from "@/content/services";
import lastmod from "@/content/lastmod.json";

/**
 * Every indexable URL. Founders no longer have pages of their own; they live
 * on /about.
 *
 * <lastmod> is the page's real last change: an insight's publish date, else
 * the latest git commit date of the files the page is built from (recorded in
 * src/content/lastmod.json by scripts/gen-lastmod.mjs). A page with no known
 * date gets no lastmod rather than the build time.
 */
const dated = lastmod as Record<string, string>;
const lastChanged = (...files: string[]) => {
  const ds = files.map((f) => dated[f]).filter(Boolean).map((d) => new Date(d).getTime());
  return ds.length ? new Date(Math.max(...ds)) : undefined;
};
const page = (route: string) => `src/app${route === "/" ? "" : route}/page.tsx`;

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, files: string[], priority = 0.6, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => {
    const lastModified = lastChanged(...files);
    return { url: `${site.url}${p === "/" ? "" : p}` || site.url, ...(lastModified ? { lastModified } : {}), priority, changeFrequency };
  };
  const st = (p: string, priority?: number, freq?: MetadataRoute.Sitemap[number]["changeFrequency"], ...content: string[]) => u(p, [page(p), ...content.map((c) => `src/content/${c}`)], priority, freq);
  return [
    st("/", 1, "weekly"), st("/services", 0.95, "weekly", "services.ts"), st("/lead-gen-ai-twin", 0.95, "weekly", "twin.ts"), st("/practices", 0.85, undefined, "practices.ts"),
    st("/insights", 0.8, "weekly", "insights.ts"), st("/faq", 0.7, undefined, "faq.ts"), st("/resources", 0.7, undefined, "resources.ts"), st("/use-cases", 0.8, undefined, "usecases.data.ts"),
    st("/about", 0.7, undefined, "authors.ts"), st("/contact", 0.7), st("/book", 0.7), st("/careers", 0.4, undefined, "jobs.ts"), st("/privacy", 0.2, "yearly"), st("/terms", 0.2, "yearly"),
    ...services.filter((s) => !s.href).map((s) => u(`/services/${s.slug}`, [page("/services/[slug]"), "src/content/services.ts", "src/content/meta.ts"], 0.85)),
    ...pagedGroups.map((g) => u(`/practices/${g.slug}`, [page("/practices/[slug]"), "src/content/practices.ts", "src/content/meta.ts"], 0.85)),
    ...useCases.map((x) => u(`/use-cases/${x.slug}`, [page("/use-cases/[slug]"), "src/content/usecases.data.ts"], 0.7)),
    ...jobs.map((j) => u(`/careers/${j.slug}`, [page("/careers/[slug]"), "src/content/jobs.ts"], 0.5, "weekly")),
    ...insights.map((i) => ({ ...u(`/insights/${i.slug}`, [], 0.6), lastModified: new Date(i.date) })),
  ];
}
