import Link from "next/link";
import { ArrowUpRight, Instagram, Linkedin, Star } from "lucide-react";
import { site, proof } from "@/content/site";
import { families, platforms } from "@/content/practices";
import { Logo } from "./Logo";
import { Copy } from "@/components/ui/Copy";

export function Footer() {
  return (
    <footer className="band band--sand relative border-t border-rule">
      <div className="container-x pb-10 pt-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo variant="full" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">B2B go-to-market, engineered. Strategy, demand generation, intelligence, enablement and custom AI agents, from Bengaluru to wherever you sell.</p>
            <div className="mt-6 flex flex-col items-start gap-2.5">
              <a href={site.aiUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember-wash px-4 py-2 text-sm font-medium text-ember-ink transition-all hover:bg-ember hover:text-white">
                The agents live at leadstrategus.ai <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a href="https://expotofunnel.com/" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember-wash px-4 py-2 text-sm font-medium text-ember-ink transition-all hover:bg-ember hover:text-white">
                Event meetings at expotofunnel.com <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="eyebrow mb-4">Services</div>
            <ul className="space-y-2.5 text-sm">
              {families.map((g) => <li key={g.slug}><Link href={`/practices/${g.slug}`} className="text-muted transition-colors hover:text-fg">{g.short}</Link></li>)}
              {platforms.map((g) => <li key={g.slug}><a href={g.url} target="_blank" rel="noopener noreferrer" className="text-muted transition-colors hover:text-fg">{g.short} ↗</a></li>)}
              <li><Link href="/services" className="text-muted transition-colors hover:text-fg">All services</Link></li>
              <li><Link href="/lead-gen-ai-twin" className="font-medium text-ember-ink">Lead Gen AI Twin</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <div className="eyebrow mb-4">Company</div>
            <ul className="space-y-2.5 text-sm">
              {[["/about", "About"], ["/use-cases", "Use cases"], ["/blog", "Blog"], ["/faq", "FAQ"], ["/careers", "Careers"], ["/contact", "Contact"], ["/book", "Book a call"]].map(([h, l]) => (
                <li key={h}><Link href={h} className="text-muted transition-colors hover:text-fg">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4">
            <div className="eyebrow mb-4">Contact</div>
            <ul className="space-y-2.5 text-sm text-muted">
              <li><a className="link-u transition-colors hover:text-fg" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>
              <li className="pt-2 max-w-xs leading-relaxed">{site.contact.hq}</li>
              <li className="flex items-center gap-2.5 pt-3">
                {[
                  { href: site.social.linkedin, label: "LeadStrategus on LinkedIn", Icon: Linkedin },
                  { href: site.social.instagram, label: "LeadStrategus on Instagram", Icon: Instagram },
                ].map(({ href, label, Icon }) => (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="inline-flex size-10 items-center justify-center rounded-full border border-rule-strong bg-paper text-fg transition-colors hover:border-ember hover:bg-ember hover:text-white">
                    <Icon className="size-[18px]" aria-hidden />
                  </a>
                ))}
                <a href={site.social.clutch} target="_blank" rel="noopener noreferrer" aria-label={`Rated ${proof.clutch.rating} on Clutch`} className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-3.5 text-[0.8rem] font-medium text-fg transition-colors hover:border-ember/50 hover:text-ember-ink">
                  <Star className="size-3.5 text-ember" fill="currentColor" strokeWidth={0} aria-hidden /> {proof.clutch.rating} on Clutch
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-rule pt-6 text-xs text-dim md:flex-row md:items-center md:justify-between">
          <div>© {new Date().getFullYear()} {site.legalName}. Bengaluru, India.</div>
          <div className="flex gap-5">
            <Link href="/privacy" className="transition-colors hover:text-muted">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-muted">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
