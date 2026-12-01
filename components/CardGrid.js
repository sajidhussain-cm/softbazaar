import { Fragment } from "react";
import SoftwareCard from "./SoftwareCard";
import AdSlot from "./AdSlot";

// The store's card grid. In long grids (8+ titles) an in-feed ad slot is
// woven in after the eighth card — it renders nothing at all until the
// owner enables AdSense in /admin/settings (see AdSlot's hard rule), so
// the grid is pixel-identical while ads are off.
export default function CardGrid({ entries }) {
  const withAd = entries.length >= 8;
  return (
    <div className="grid">
      {entries.map((e, i) => (
        <Fragment key={e.slug}>
          <SoftwareCard entry={e} />
          {withAd && i === 7 ? <AdSlot variant="infeed" /> : null}
        </Fragment>
      ))}
    </div>
  );
}
