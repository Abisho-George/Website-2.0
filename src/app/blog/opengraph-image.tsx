import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "The LeadStrategus blog";

export default function Image() {
  return ogImage({ kicker: "Blog", title: "Notes from the sales floor", sub: "Practical writing on B2B selling, sales leadership, marketing and go-to-market." });
}
