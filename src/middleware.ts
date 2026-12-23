import { NextResponse, type NextRequest } from "next/server";
import oldBlogRedirects from "@/content/blog/redirects.json";

/** Every address is served from this host; the bare domain sends visitors here. */
const CANONICAL_HOST = "www.leadstrategus.com";
const BARE_HOST = "leadstrategus.com";

/** Decoded, without a trailing slash, lower-case: how an old address is looked up. */
const key = (path: string) => {
  let p = path;
  try { p = decodeURIComponent(path); } catch { /* a malformed escape: match it as sent */ }
  return (p.replace(/\/+$/, "") || "/").toLowerCase();
};

/**
 * The 160 old WordPress blog addresses (seo/LeadStrategus-redirects.csv in the
 * blog package): 159 go straight to their final page, /hello-world returns 410.
 * They match with or without the trailing slash, whatever the case and however
 * the two addresses made of bold Unicode letters arrive encoded.
 */
const oldBlog = new Map<string, string | number>(Object.entries(oldBlogRedirects as Record<string, string | number>).map(([from, to]) => [key(from), to]));

/** 301 map from the legacy WordPress site. Extend from the URL inventory before cutover. */
const redirects: Record<string, string> = {
  "/comprehensive-marketing-services": "/practices/demand-generation",
  "/social-selling": "/services/social-selling",
  "/lead-generation-in-a-box": "/services/lead-generation-in-a-box",
  "/webinar-as-a-service": "/services/webinar-as-a-service",
  "/quiz-as-a-service": "/services/quiz-as-a-service",
  "/account-based-marketing": "/services/account-based-marketing",
  "/open-source-intelligence-in-sales-and-marketing": "/services/osint-for-sales",
  "/faqs": "/faq",
  "/leadstrategus-blog": "/blog",
  // "/future-ready-demand-generation-2025" and "/demand-generation-2025-what-changes-how-to-succeed"
  // are old blog addresses: blog/redirects.json sends them to the rewritten post
  "/webinar-summary-future-ready-demand-generation-2025-an-action-plan": "/insights/demand-generation-2026-what-changed",
  "/tag/saas": "/insights",

  // services and families restructured to the 2026 master portfolio
  "/services/ai-in-gtm-training": "/services/coaching-and-training",
  "/services/change-management": "/services/sales-marketing-consulting",
  "/services/competitive-intelligence": "/services/market-intelligence",
  "/services/database-as-a-service": "/services/account-prospect-intelligence",
  "/services/icp-definition": "/services/gtm-setup",
  "/services/india-entry": "/services/gtm-setup",
  "/services/market-research": "/services/research-and-forecasting",
  "/services/marketing-training": "/services/coaching-and-training",
  "/services/outbound-sequencing": "/services/lead-generation-in-a-box",
  "/services/pricing-and-packaging": "/services/repositioning",
  "/services/sales-coaching": "/services/coaching-and-training",
  "/services/gtm-ai-twin": "/lead-gen-ai-twin",
  // the service was renamed from GTM AI Twin
  "/gtm-ai-twin": "/lead-gen-ai-twin",
  "/practices/revenue-intelligence": "/practices/account-intelligence",
  // there is no pricing page; engagements are scoped on a call
  "/pricing": "/services",
  "/practices/revenue-operations": "/services/revenue-operations",
  // the old sample case studies now land on the use-case library
  "/work": "/use-cases",
  // the library was briefly called "case studies"
  "/case-studies": "/use-cases",
};

/**
 * One hop to the final address. Next's own trailing-slash redirect is switched
 * off (skipTrailingSlashRedirect in next.config) so that an old address such as
 * /dosf/ goes straight to its page rather than to /dosf first; the slash is
 * dropped here instead. On the bare domain the redirect also moves to www, in
 * the same hop, whenever the bare domain reaches the app.
 */
export function middleware(req: NextRequest) {
  const bare = (req.headers.get("host") ?? "").split(":")[0] === BARE_HOST;
  const go = (target: string, status = 301) => {
    if (/^https?:/.test(target)) return NextResponse.redirect(target, status);
    // a plain URL, not a clone of nextUrl, which would put the request's trailing slash back
    const url = new URL(target, req.url);
    url.search = req.nextUrl.search;
    if (bare) { url.protocol = "https:"; url.host = CANONICAL_HOST; url.port = ""; }
    return NextResponse.redirect(url, status);
  };

  const old = oldBlog.get(key(req.nextUrl.pathname));
  if (old === 410) return new NextResponse("Gone", { status: 410, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });
  if (typeof old === "string") return go(old);

  const path = req.nextUrl.pathname.replace(/\/+$/, "") || "/";
  // the platforms live on their own websites
  const external: Record<string, string> = {
    "/practices/leadstrategus-ai": "https://leadstrategus.ai/",
    "/practices/expotofunnel": "https://expotofunnel.com/",
  };
  if (external[path]) return go(external[path]);
  const target = redirects[path];
  if (target) return go(target);
  // founders no longer have profile pages: land on their card, which opens itself
  const author = path.match(/^\/authors?\/([a-z0-9-]+)$/);
  if (author && ["kingshuk-hazra", "anindita-hazra"].includes(author[1])) {
    return go(`/about#${author[1]}`);
  }
  if (path.startsWith("/case-studies/")) {
    return go(path.replace(/^\/case-studies\//, "/use-cases/"));
  }
  if (path.startsWith("/work/")) {
    return go("/use-cases");
  }
  if (path.startsWith("/tag/") || path.startsWith("/category/") || path.startsWith("/author/") || path.startsWith("/authors/")) {
    return go("/insights");
  }
  // what Next would do itself: drop a trailing slash (308), moving to www as well if needed
  if (req.nextUrl.pathname !== path) return go(path, 308);
  if (bare) return go(path);
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
