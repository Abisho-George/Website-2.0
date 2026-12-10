import Script from "next/script";

/**
 * Google Analytics 4 and the LinkedIn Insight Tag. Each loads only when its ID
 * is set (NEXT_PUBLIC_GA4_ID, NEXT_PUBLIC_LINKEDIN_PARTNER_ID), and both load
 * after the page has finished loading (lazyOnload), so they never compete
 * with the page for the network or the main thread.
 */
export function Analytics() {
  const ga = process.env.NEXT_PUBLIC_GA4_ID;
  const li = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID;
  return (
    <>
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}`} strategy="lazyOnload" />
          <Script id="ga4" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;gtag('js',new Date());gtag('config',${JSON.stringify(ga)});`}
          </Script>
        </>
      )}
      {li && (
        <Script id="linkedin-insight" strategy="lazyOnload">
          {`window._linkedin_partner_id=${JSON.stringify(li)};window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(window._linkedin_partner_id);(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s);})(window.lintrk);`}
        </Script>
      )}
    </>
  );
}
