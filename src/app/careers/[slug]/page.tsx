import { notFound } from "next/navigation";
import { Briefcase, Check, MapPin } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Breadcrumb } from "@/components/site/Blocks";
import { ApplicationForm } from "@/components/site/ApplicationForm";
import { JsonLd } from "@/components/ui/JsonLd";
import { jobs, getJob } from "@/content/jobs";
import { buildMetadata, breadcrumbJsonLd, jobPostingJsonLd, pageJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return jobs.map((j) => ({ slug: j.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const j = getJob((await params).slug);
  if (!j) return {};
  return buildMetadata({
    title: `${j.title}, ${j.location}`,
    description: `${j.title} at LeadStrategus, ${j.location}. ${j.summary}`,
    path: `/careers/${j.slug}`,
    keywords: [j.title, `${j.title} ${j.location}`, j.team, "LeadStrategus careers"],
  });
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="h4">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((t) => (
          <li key={t} className="flex gap-3 text-[0.98rem] leading-relaxed text-fg-soft">
            <Check className="mt-1 size-4 shrink-0 text-ember" aria-hidden />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const j = getJob((await params).slug);
  if (!j) notFound();
  const path = `/careers/${j.slug}`;
  return (
    <>
      <JsonLd data={[...pageJsonLd({ type: "WebPage", name: j.title, description: `${j.title} at LeadStrategus, ${j.location}. ${j.summary}`, path }), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Careers", path: "/careers" }, { name: j.title, path }]), jobPostingJsonLd(j)]} />
      <section className="bg-paper pt-[var(--nav-h)]">
        <div className="container-x py-10 md:py-14">
          <Breadcrumb items={[{ label: "Careers", href: "/careers" }, { label: j.title }]} />
          <h1 className="display-3 mt-6">{j.title}</h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] text-fg-soft">
            <span>{j.team}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-muted" aria-hidden />{j.location} · {j.workplace}</span>
            <span className="inline-flex items-center gap-1.5"><Briefcase className="size-4 text-muted" aria-hidden />{j.kind}</span>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {j.facts.map((f) => (
              <div key={f.k} className="rounded-xl border border-rule bg-paper px-4 py-3">
                <dt className="kicker text-muted">{f.k}</dt>
                <dd className="mt-1 font-display text-[1rem] font-bold">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section band="sand" pad="tight">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-10 lg:col-span-7">
            <section>
              <h2 className="h4">About the role</h2>
              {j.about.map((p) => <p key={p} className="mt-3 text-[0.98rem] leading-relaxed text-fg-soft">{p}</p>)}
            </section>
            <List title="Responsibilities" items={j.responsibilities} />
            <section>
              <h2 className="h4">Skills</h2>
              <ul className="mt-4 flex flex-wrap gap-2">{j.skills.map((s) => <li key={s} className="rounded-full border border-rule-strong bg-paper px-3 py-1 text-[0.88rem] text-fg-soft">{s}</li>)}</ul>
            </section>
            <List title="Who can apply" items={j.whoCanApply} />
            <List title="Requirements" items={j.requirements} />
            <List title="What you will gain" items={j.whatYouGet} />
          </div>
          <div id="apply" className="scroll-mt-28 lg:col-span-5">
            <div className="rounded-[var(--radius-lg)] border border-rule bg-paper p-6 md:p-7 lg:sticky lg:top-28">
              <h2 className="h3">Apply for this role</h2>
              <p className="mb-6 mt-2 text-[0.95rem] text-fg-soft">Your application comes straight to our hiring inbox.</p>
              <ApplicationForm job={j.slug} jobTitle={j.title} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
