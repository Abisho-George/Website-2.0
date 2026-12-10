"use client";
import { useEffect } from "react";

/**
 * Records a GA4 "generate_lead" event once, on the page a visitor reaches
 * only after an enquiry was accepted (/contact/thanks). If gtag.js has not
 * loaded yet the call is queued on dataLayer and sent when it does.
 */
export function LeadEvent({ type }: { type?: string }) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_GA4_ID) return;
    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    // eslint-disable-next-line prefer-rest-params
    const gtag = w.gtag ?? function () { w.dataLayer!.push(arguments); };
    gtag("event", "generate_lead", { form: "contact", enquiry_type: type ?? "unknown" });
  }, [type]);
  return null;
}
