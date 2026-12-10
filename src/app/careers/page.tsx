import { Section } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { RoleList } from "@/components/site/RoleList";
import { JsonLd } from "@/components/ui/JsonLd";
import { jobs } from "@/content/jobs";
import { site } from "@/content/site";
import { buildMetadata, pageJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Careers",
  description: "Open roles at LeadStrategus in Bengaluru. Work on B2B go-to-market, account-based marketing and AI-led sales programmes with an experienced founding team.",
  path: "/careers",
  keywords: ["LeadStrategus careers", "LeadStrategus jobs", "business development internship Bengaluru", "B2B marketing jobs Bengaluru"],
});

export default function CareersPage() {
  return (
    <>
      <JsonLd data={pageJsonLd({ type: "CollectionPage", name: "Careers", description: metadata.description as string, path: "/careers" })} />
      <PageHero title={<>Learn GTM by <em>running it.</em></>} lede="A small firm where every person owns a number and works directly with founders who have led marketing at AWS and Gartner." />
      <Section className="hero-next" pad="tight">
        <h2 className="h3">Roles available</h2>
        <div className="mt-6">
          <RoleList jobs={jobs} />
        </div>
        <p className="mt-8 text-sm text-muted">
          Don&apos;t see the right role? Send your resume to <a className="link-u text-fg" href={`mailto:${site.contact.email}?subject=Career enquiry`}>{site.contact.email}</a>.
        </p>
      </Section>
    </>
  );
}
