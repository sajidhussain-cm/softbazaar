import Link from "next/link";
import { CATEGORIES } from "../lib/categories";
import NewsletterForm from "./NewsletterForm";

export default function Footer({ settings }) {
  return (
    <footer className="site-footer">
      {/* The footer letter band (polish round, 2026-12-04): the signup
          used to live only on the homepage strip and the contact page.
          It now closes every page, on the same /api/subscribe backend
          and the same admin Subscribers list — one list, one system. */}
      <div className="wrap footer-nl">
        <div className="nl-inner footer-nl-inner">
          <div>
            <h2>The weekly shelf letter</h2>
            <p>
              One short email a week: the best new titles shelved here,
              and nothing else. No spam, no selling your address — leave
              any time with one click in the letter itself.
            </p>
          </div>
          <NewsletterForm source="footer" />
        </div>
      </div>
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Link className="brand" href="/" aria-label={`${settings.siteName} home`} style={{ marginBottom: 12 }}>
            <img className="brand-mark footer-mark" src="/brand-mark-light.png" alt="" width={54} height={54} />
            <span className="brand-name">{settings.siteName}</span>
          </Link>
          <p>{settings.footerNote}</p>
        </div>
        <nav aria-label="Categories">
          <h3>Categories</h3>
          <ul className="footer-cats">
            {CATEGORIES.filter((c) => !["android-apps", "pc-games", "android-games"].includes(c.slug)).map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Site">
          <h3>Site</h3>
          <ul>
            <li><Link href="/all">All software</Link></li>
            <li><Link href="/android">Android apps</Link></li>
            <li><Link href="/games">PC games</Link></li>
            <li><Link href="/android/games">Android games</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/free-games">Free games</Link></li>
            <li><Link href="/deals">Free deals</Link></li>
            <li><Link href="/guides">Guides</Link></li>
            <li><Link href="/compare">Comparisons</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/search">Search</Link></li>
          </ul>
        </nav>
      </div>
      <div className="wrap footer-legal">
        <span>
          © {new Date().getFullYear()} {settings.siteName}. All software names and
          trademarks belong to their respective owners. {settings.siteName} does
          not host any files — downloads are served by the developers themselves.
        </span>
        <span>
          <Link href="/about">About</Link> · <Link href="/contact">Contact</Link> ·{" "}
          <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
        </span>
      </div>
    </footer>
  );
}
