"use client";
import { useEffect, useState, useRef } from "react";
import Script from "next/script";
import { adsEnabled, publisher } from "./adsense";
const ga = process.env.NEXT_PUBLIC_GA_ID,
  slot = process.env.NEXT_PUBLIC_AD_SLOT;
declare global {
  interface Window {
    dataLayer: unknown[];
    adsbygoogle: unknown[];
  }
}
function useConsent() {
  const [ok, set] = useState(false);
  useEffect(() => {
    function grant() {
      set(true);
    }
    window.addEventListener("mastereditor:consent", grant);
    return () => window.removeEventListener("mastereditor:consent", grant);
  }, []);
  return ok;
}
let enabled = false;
function googleEvent(...args: unknown[]) {
  if (args.length) window.dataLayer.push(arguments);
}
export function track(
  event: "search" | "start" | "success" | "failed" | "download_click",
  tool?: string,
) {
  if (enabled) googleEvent("event", event, { tool });
}
export function Analytics() {
  const ok = useConsent();
  if (!ok || !ga) return null;
  return (
    <Script
      src={"https://www.googletagmanager.com/gtag/js?id=" + ga}
      onLoad={() => {
        window.dataLayer ??= [];
        enabled = true;
        googleEvent("js", new Date());
        googleEvent("config", ga, {
          page_location: location.origin + location.pathname,
        });
      }}
    />
  );
}

// Optional manual units are independent of Auto ads. Never request a unit
// without its own slot ID, the site loader, and an explicit consent signal.
const placements = {
  home: process.env.NEXT_PUBLIC_AD_HOME_SLOT || slot,
  master: process.env.NEXT_PUBLIC_AD_MASTER_SLOT || slot,
  tool: slot,
  guides: process.env.NEXT_PUBLIC_AD_GUIDES_SLOT,
  category: process.env.NEXT_PUBLIC_AD_CATEGORY_SLOT,
  article: process.env.NEXT_PUBLIC_AD_ARTICLE_SLOT,
};
export function Ad({
  placement = "tool",
}: {
  placement?: keyof typeof placements;
}) {
  const unit = placements[placement];
  if (!adsEnabled || !unit || !/^\d+$/.test(unit)) return null;
  return <ManualUnit unit={unit} />;
}
function ManualUnit({ unit }: { unit: string }) {
  const ok = useConsent();
  const el = useRef<HTMLModElement>(null);
  const requested = useRef(false);
  useEffect(() => {
    const node = el.current;
    if (
      !ok ||
      !node ||
      requested.current ||
      !document.querySelector('script[src*="adsbygoogle.js"]')
    )
      return;
    function request() {
      if (requested.current || !node?.clientWidth) return;
      requested.current = true;
      (window.adsbygoogle ??= []).push({});
    }
    if (!("IntersectionObserver" in window)) {
      request();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          request();
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ok]);
  if (!ok) return null;
  return (
    <aside className="advert" aria-label="Advertisement">
      Advertisement
      <ins
        ref={el}
        className="adsbygoogle"
        style={{ display: "block", height: 250 }}
        data-ad-client={publisher}
        data-ad-slot={unit}
        data-ad-format="horizontal"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
