import Link from "next/link";
import AppTile from "./AppTile";
import { getTrending } from "../lib/software";
import { CATEGORIES } from "../lib/categories";

// The branded 404 body (retest #3): the old bare Next.js black page is
// gone. A visitor who lands on a wrong address gets the store's own
// voice, a working search box, the trending shelf and the category
// index — every route out leads somewhere real.
export default async function NotFoundContent() {
  let trending = [];
  try {
    trending = (await getTrending(8)).slice(0, 8);
  } catch {
    trending = [];
  }
  return (
    <div className="wrap notfound">
      <p className="guide-kicker">404 — wrong shelf</p>
      <h1>This shelf is empty.</h1>
      <p className="notfound-sub">
        The page you asked for is not on SoftBazaar — the address may be
        mistyped, or the page has moved. The software is all still here:
        search for it, or start from a shelf below.
      </p>
      <form className="search-box notfound-search" action="/search" method="get" role="search">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.8-3.8" />
        </svg>
        <input type="search" name="q" placeholder="Search software — try “video editor” or “antivirus”" aria-label="Search software" />
        <button type="submit">Search</button>
      </form>
      {trending.length ? (
        <>
          <h2 className="notfound-h">Popular right now</h2>
          <div className="notfound-pop">
            {trending.map((e) => (
              <Link key={e.slug} href={`/software/${e.slug}`} className="notfound-item">
                <AppTile entry={e} size="sm" />
                <span>{e.name}</span>
              </Link>
            ))}
          </div>
        </>
      ) : null}
      <h2 className="notfound-h">Browse the shelves</h2>
      <div className="notfound-cats">
        <Link href="/all">All software</Link>
        <Link href="/android">Android apps</Link>
        <Link href="/games">PC games</Link>
        <Link href="/android/games">Android games</Link>
        {CATEGORIES.filter((c) => !["android-apps", "pc-games", "android-games"].includes(c.slug)).map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`}>
            {c.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
