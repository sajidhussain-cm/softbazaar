import Link from "next/link";
import { CATEGORIES } from "../lib/categories";

export default function Footer({ settings }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <span className="brand" style={{ marginBottom: 12 }}>
            <img className="brand-mark footer-mark" src="/brand-mark-light.png" alt="" width={54} height={54} />
            <span className="brand-name">{settings.siteName}</span>
          </span>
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
