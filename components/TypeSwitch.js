import Link from "next/link";

// Second-level switch (Software/Games on PC, Apps/Games on Android),
// rendered under the platform switch. Same segmented-control styling as
// PlatformSwitch with a `type-switch` modifier for spacing.
export default function TypeSwitch({ active, softwareHref, gamesHref, softwareLabel = "Software", gamesLabel = "Games" }) {
  return (
    <div className="platform-switch type-switch" role="tablist" aria-label="Content type">
      <Link href={softwareHref} className={`ps-opt${active === "software" ? " on" : ""}`} role="tab" aria-selected={active === "software"}>
        {softwareLabel}
      </Link>
      <Link href={gamesHref} className={`ps-opt${active === "games" ? " on" : ""}`} role="tab" aria-selected={active === "games"}>
        {gamesLabel}
      </Link>
    </div>
  );
}
