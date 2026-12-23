import { ogImage, ogSize, ogContentType } from "@/lib/og";
import { topics, getTopic } from "@/content/blog";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "A topic on the LeadStrategus blog";

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ topic: string }> }) {
  const t = getTopic((await params).topic);
  return ogImage({ kicker: "Blog", title: t?.name ?? "Blog", sub: t?.blurb });
}
