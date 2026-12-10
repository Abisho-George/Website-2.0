import { Check, MapPin } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { ApplicationForm } from "@/components/site/ApplicationForm";
import { JsonLd } from "@/components/ui/JsonLd";
import { jobs } from "@/content/jobs";
import { buildMetadata, pageJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Careers: Business Development Internship",
  description: "LeadStrategus is hiring two Business Development interns in Bengaluru: enterprise sales research, ABM and AI-led outreach. ₹30,000 a month, three months.",
  path: "/careers",
  keywords: ["LeadStrategus careers", "business development internship Bengaluru", "sales internship Bangalore", "ABM internship", "MBA internship Bengaluru"],
});

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="h4">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {items.map((t) => (
          <li key={t} className="flex gap-3 text-[0.98rem] leading-relaxed text-fg-soft">
            <Check className="mt-1 size-4 shrink-0 text-ember" aria-hidden />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function CareersPage() {
  return (
    <>
      <JsonLd data={pageJsonLd({ type: "WebPage", name: "Careers", description: metadata.description as string, path: "/careers" })} />
      <PageHero title={<>Learn GTM by <em>running it.</em></>} lede="A small firm where every person owns a number and works directly with founders who have led marketing at AWS and Gartner." />
      {jobs.map((j) => (
        <Section key={j.slug} id={j.slug} className="hero-next scroll-mt-28">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-full bg-ember-wash px-3 py-1 text-[0.8rem] font-semibold text-ember-ink">
                  <span className="size-1.5 rounded-full bg-ember" aria-hidden /> Actively hiring · {j.kind}
                </span>
                <h2 className="h2 mt-4">{j.title}</h2>
                <p className="mt-2 inline-flex items-center gap-1.5 text-muted"><MapPin className="size-4" aria-hidden /> LeadStrategus, Bengaluru</p>
              </Reveal>
              <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {j.facts.map((f) => (
                  <div key={f.k} className="rounded-xl border border-rule bg-paper px-4 py-3">
                    <dt className="kicker text-muted">{f.k}</dt>
                    <dd className="mt-1 font-display text-[1.02rem] font-bold">{f.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-10 space-y-10">
                <div>
                  <h3 className="h4">About the internship</h3>
                  {j.about.map((p) => <p key={p} className="mt-3 text-[0.98rem] leading-relaxed text-fg-soft">{p}</p>)}
                </div>
                <List title="Day-to-day responsibilities" items={j.responsibilities} />
                <div>
                  <h3 className="h4">Skills required</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">{j.skills.map((s) => <li key={s} className="rounded-full border border-rule px-3 py-1 text-[0.88rem] text-fg-soft">{s}</li>)}</ul>
                </div>
                <List title="Who can apply" items={j.whoCanApply} />
                <List title="Other requirements" items={j.requirements} />
                <List title="What you will get" items={j.whatYouGet} />
                <div>
                  <h3 className="h4">Perks</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">{j.perks.map((s) => <li key={s} className="rounded-full bg-sand px-3 py-1 text-[0.88rem] text-fg-soft">{s}</li>)}</ul>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-[var(--radius-lg)] border border-rule bg-sand p-6 md:p-7 lg:sticky lg:top-28">
                <h3 className="h3">Apply for this role</h3>
                <p className="mt-2 mb-6 text-[0.95rem] text-fg-soft">It takes two minutes. Your application comes straight to our inbox.</p>
                <ApplicationForm job={j.slug} jobTitle={j.title} />
              </div>
            </div>
          </div>
        </Section>
      ))}
    </>
  );
}
