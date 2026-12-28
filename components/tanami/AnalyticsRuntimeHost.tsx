"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

const DEFAULT_GA4_ID = "G-THE8K58M85";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    trackTanamiEvent?: (eventName: string, params?: Record<string, unknown>) => void;
  }
}

export default function AnalyticsRuntimeHost() {
  const pathname = usePathname();
  const [gaId, setGaId] = useState<string>(DEFAULT_GA4_ID);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/sync", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.payload?.monetization?.analyticsId) return;
        const remoteId = String(data.payload.monetization.analyticsId).trim();
        if (/^G-[A-Z0-9]{6,15}$/i.test(remoteId)) {
          setGaId(remoteId.toUpperCase());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    window.trackTanamiEvent = (eventName: string, params?: Record<string, unknown>) => {
      if (typeof window !== "undefined" && typeof window.gtag === "function") {
        window.gtag("event", eventName, {
          send_to: gaId,
          page_path: window.location.pathname,
          ...params,
        });
      }
    };
  }, [gaId]);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.gtag === "function" && gaId) {
      window.gtag("config", gaId, { page_path: pathname });
    }
  }, [pathname, gaId]);

  if (!gaId) return null;

  return (
    <>
      <Script
        src={"https://googletagmanager.com" + "/gtag/js?id=" + gaId}
        strategy="afterInteractive"
      />
      <Script id="tanami-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${gaId}', { send_page_view: true });
        `}
      </Script>
    </>
  );
}