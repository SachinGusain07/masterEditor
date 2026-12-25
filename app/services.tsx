"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
const ga = process.env.NEXT_PUBLIC_GA_ID,
  client = process.env.NEXT_PUBLIC_AD_CLIENT,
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
export function Ad({
  placement = "tool",
}: {
  placement?: "home" | "master" | "tool";
}) {
  const unit =
    (placement === "home"
      ? process.env.NEXT_PUBLIC_AD_HOME_SLOT
      : placement === "master"
        ? process.env.NEXT_PUBLIC_AD_MASTER_SLOT
        : slot) || slot;
  const ok = useConsent();
  if (!client || !unit) return null;
  return (
    <aside className="advert" aria-label="Advertisement">
      {ok && (
        <>
          Advertisement
          <ins
            className="adsbygoogle"
            style={{ display: "block", height: 250 }}
            data-ad-client={client}
            data-ad-slot={unit}
          />
          <Script
            crossOrigin="anonymous"
            src={
              "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
              client
            }
            onReady={() => {
              (window.adsbygoogle ??= []).push({});
            }}
          />
        </>
      )}
    </aside>
  );
}
