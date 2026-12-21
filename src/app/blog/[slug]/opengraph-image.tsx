import { ogImage, ogSize, ogContentType } from "@/lib/og";
import { posts, getPost, getTopic } from "@/content/blog";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "An article from the LeadStrategus blog";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug);
  if (!p) return ogImage({ title: "Blog" });
  return ogImage({ kicker: `Blog · ${getTopic(p.topic)?.name ?? ""}`, title: p.title, sub: p.description });
}
