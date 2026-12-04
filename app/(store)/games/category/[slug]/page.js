import Link from "next/link";
import OnwardBand from "../../../../../components/OnwardBand";
import { socialMeta } from "../../../../../lib/site";
import { notFound } from "next/navigation";
import CatalogBrowser from "../../../../../components/CatalogBrowser";
import {
  PC_GAME_CATEGORIES,
  isPcGame,
  pcGameCategoryBySlug,
} from "../../../../../lib/game-categories";
import { getActiveSoftware } from "../../../../../lib/software";
import { SITE_NAME } from "../../../../../lib/site";

export function generateStaticParams() {
  return PC_GAME_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const cat = pcGameCategoryBySlug(params.slug);
  if (!cat) return {};
  const title = `${cat.name} — PC games`;
  const description = `Get ${cat.name.toLowerCase()} games for PC from their official store pages — Steam, Epic and the publishers' own sites, honestly labelled. ${cat.blurb}`;
  return {
    title,
    description,
    alternates: { canonical: `/games/category/${cat.slug}` },
    ...socialMeta(`${title} | SoftBazaar`, description, `/games/category/${cat.slug}`),
  };
}

export default async function PcGameCategoryPage({ params }) {
  const cat = pcGameCategoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = (await getActiveSoftware())
    .filter((s) => isPcGame(s) && s.gameCategory === cat.slug)
    .map((e, i) => ({ ...e, _idx: i }));

  return (
    <div className="wrap">
      <p className="crumb" style={{ paddingTop: 22 }}>
        <Link href="/games">PC games</Link> › {cat.name}
      </p>
      <div className="page-head">
        <h1>{cat.name}</h1>
        <p>{cat.blurb}</p>
      </div>
      <section className="shelf" style={{ paddingTop: 22 }}>
        {entries.length ? (
          <CatalogBrowser entries={entries} pageSize={60} />
        ) : (
          <p className="empty">
            <strong>No games on this shelf yet.</strong> We are stocking it —
            every game has to earn its place with an official store page
            before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
      <OnwardBand
        cards={[
          { href: "/free-games", kicker: "Free to keep", title: "Free games", blurb: "Where the genuinely free games live: Epic's weekly giveaway, Steam's free-to-play shelves and GOG's free corner." },
          { href: "/deals", kicker: "Ending soon", title: "Free deals", blurb: "Paid games that are free to keep right now — each with its normal price and the moment the offer ends." },
          { href: "/games", kicker: "Everything", title: "All PC games", blurb: "Every genre shelf in the PC games storefront, from battle royale to strategy." },
          { href: "/", kicker: "Not just games", title: "PC software", blurb: "Editors, browsers, players and tools — the software shelves that fill the rest of the store." },
        ]}
      />
    </div>
  );
}
