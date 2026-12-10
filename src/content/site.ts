/**
 * Site-wide configuration.
 * Anything wrapped in [[double brackets]] anywhere in /content is a PLACEHOLDER:
 * it renders with a dashed underline and is listed in PLACEHOLDERS.md.
 */
export const site = {
  name: "LeadStrategus",
  legalName: "LeadStrategus Private Limited",
  tagline: "Go-to-market, engineered",
  description:
    "LeadStrategus is a Bengaluru-headquartered B2B go-to-market firm. We design, run and automate revenue engines for technology companies, from positioning and intent intelligence to demand generation, enablement and custom AI agents that book the meetings.",
  url: "https://www.leadstrategus.com",
  aiUrl: "https://leadstrategus.ai",
  /** The in-person programme, run on the LeadStrategus.ai site. */
  workshop: {
    name: "GTM Engineering Workshop",
    url: "https://leadstrategus.ai/gtm-workshop",
    linkText: "GTM Engineering Workshop in Bengaluru",
    summary: "a 5-day, in-person programme in Whitefield, Bengaluru, where founders and sales teams build their own outbound engine, followed by 4 weeks of guided implementation.",
  },
  founded: 2018,
  contact: {
    email: "mail@leadstrategus.com",
    hq: "Bizzhub, Brigade Tech Park, near ITPL Main Road, Pattandur Agrahara, Whitefield, Bengaluru, Karnataka 560066",
    // Brigade Tech Park, Whitefield (OpenStreetMap / Nominatim geocode)
    geo: { lat: 12.9859065, lng: 77.7401075 },
    address: {
      street: "Bizzhub, Brigade Tech Park, near ITPL Main Road, Pattandur Agrahara",
      locality: "Whitefield, Bengaluru",
      region: "Karnataka",
      postalCode: "560066",
      country: "IN",
    },
  },
  social: {
    linkedin: "https://www.linkedin.com/company/leadstrategus",
    clutch: "https://clutch.co/profile/leadstrategus",
    instagram: "https://www.instagram.com/leadstrategus/",
  },
  booking: {
    // Set NEXT_PUBLIC_CAL_LINK (e.g. "leadstrategus/strategy-call") to embed Cal.com on /book
    calLink: process.env.NEXT_PUBLIC_CAL_LINK ?? "",
  },
};

export const nav = {
  primary: [
    { label: "Practices", href: "/practices", mega: true },
    { label: "Lead Gen AI Twin", href: "/lead-gen-ai-twin", highlight: true },
    { label: "Use cases", href: "/use-cases" },
    { label: "Insights", href: "/insights" },
    { label: "About", href: "/about" },
  ],
  cta: { label: "Book a strategy call", href: "/book" },
};

export const proof = {
  // The founders' prior employers. Public on LinkedIn/Crunchbase.
  pedigree: ["AWS", "Gartner", "SAP", "Oracle", "IBM", "Pluralsight", "IMRB"],
  clutch: { rating: "5.0", reviews: "7" },
  stats: [
    { value: "8", suffix: "yrs", label: "running B2B pipeline programmes" },
  ],
  verticals: [
    "SaaS", "DevTools", "Cloud & Infrastructure", "Healthcare IT", "Document Software",
    "Software Testing", "Media Technology", "Cybersecurity", "Fintech", "IT Services",
  ],
};
