import { ogImage, ogSize, ogContentType } from "@/lib/og";
import { jobs, getJob } from "@/content/jobs";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "A role at LeadStrategus";

export function generateStaticParams() {
  return jobs.map((j) => ({ slug: j.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const j = getJob((await params).slug);
  if (!j) return ogImage({ title: "Careers" });
  return ogImage({ kicker: `Careers · ${j.kind}`, title: j.title, sub: `${j.location} · ${j.workplace}` });
}
