import Script from "next/script";
import { getSettings } from "../lib/settings";
import AdPush from "./AdPush";

// ── AdSense-ready ad slot ──────────────────────────────────────────────
// HARD RULE: while the owner has not entered an AdSense publisher ID in
// /admin/settings, this component renders NOTHING — no box, no text, no
// reserved space, no layout shift. The moment an ID exists, the loader
// script is emitted (once per page) and each slot renders one standard
// responsive unit. Positions are chosen in the pages that render slots:
// home leaderboard, in-feed (long card grids), detail sidebar, page end.
export default async function AdSlot({ variant = "leaderboard" }) {
  const settings = await getSettings();
  const publisherId = (settings.adsensePublisherId || "").trim();
  if (!publisherId) return null;

  return (
    <div className={`ad-slot ad-${variant}`} data-ad-slot={variant}>
      <Script
        id="adsbygoogle-loader"
        async
        strategy="afterInteractive"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId)}`}
        crossOrigin="anonymous"
      />
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={publisherId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <AdPush />
    </div>
  );
}
