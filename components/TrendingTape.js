import Link from "next/link";
import AppTile from "./AppTile";

// One tick of the trending tape (owner pick T5 "Ticker Tape",
// 2026-12-02): a small tile with the app's name printed beside it,
// followed by a tangerine dot separator. The set is rendered twice for
// the seamless loop; the second pass is hidden from assistive tech and
// out of the tab order — it is pure motion dressing.
function TapeTick({ entry, dup = false }) {
  return (
    <>
      <Link
        className="tick"
        href={`/software/${entry.slug}`}
        title={entry.name}
        aria-label={dup ? undefined : entry.name}
        aria-hidden={dup || undefined}
        tabIndex={dup ? -1 : undefined}
      >
        <AppTile entry={entry} size="sm" />
        <span className="tick-name">{entry.name}</span>
      </Link>
      <span className="tick-dot" aria-hidden="true">
        •
      </span>
    </>
  );
}

// The T5 ticker tape, shared by both storefronts (restored 2026-12-04
// at the owner's word — the tape moves sideways again; the static
// ranked chart that briefly replaced it is retired). `entries` is the
// trending set; the track renders it twice and translates -50% for a
// seamless loop. A short set (the Android storefront's five) is first
// repeated until it is wide enough to loop without a gap — the same
// five names simply ride past more than once.
export default function TrendingTape({ entries, siteName, label }) {
  if (!entries.length) return null;
  let set = entries;
  while (set.length < 12) set = [...set, ...entries];
  return (
    <div className="tape-zone">
      <div className="wrap">
        <div className="tape-label">
          <span className="wall-title">
            <i className="dot" aria-hidden="true" />
            Trending on {siteName}
          </span>
          <span className="wall-note">Updated weekly</span>
        </div>
      </div>
      <section className="tape-strip" aria-label={label}>
        <div className="wrap">
          <div className="tape-marquee">
            <div className="tape-track">
              {set.map((e, i) => (
                <TapeTick key={`${e.slug}-${i}`} entry={e} />
              ))}
              {set.map((e, i) => (
                <TapeTick key={`dup-${e.slug}-${i}`} entry={e} dup />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
