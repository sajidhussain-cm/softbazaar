import Link from "next/link";

// The onward band (polish round, 2026-12-04): category pages used to
// end at the bottom of their grid — a dead end. This band closes them
// with the store's obvious next doors, in the same guide-card language
// the homepage's "Beyond the PC" band already speaks. Cards are passed
// per storefront so every band stays inside its own corner of the
// store (PC, Android, PC games, Android games).
export default function OnwardBand({ heading = "Keep exploring", cards }) {
  if (!cards?.length) return null;
  return (
    <section className="shelf" style={{ paddingTop: 8 }}>
      <div className="shelf-head">
        <h2>{heading}</h2>
      </div>
      <div className="guide-grid">
        {cards.map((c) => (
          <Link key={c.href} className="guide-card" href={c.href}>
            <span className="guide-kicker">{c.kicker}</span>
            <h2>{c.title}</h2>
            <p>{c.blurb}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
