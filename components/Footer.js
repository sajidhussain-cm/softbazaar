import Link from "next/link";
import { CATEGORIES } from "../lib/categories";

export default function Footer({ settings }) {
  const cols = [CATEGORIES.slice(0, 5), CATEGORIES.slice(5, 10), CATEGORIES.slice(10)];
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <span className="brand" style={{ marginBottom: 10 }}>
            <span className="brand-tile">SB</span>
            <span className="brand-name">{settings.siteName}</span>
          </span>
          <p>{settings.footerNote}</p>
        </div>
        {cols.map((col, i) => (
          <nav key={i} aria-label={`Categories ${i + 1}`}>
            <h3>{i === 0 ? "Categories" : "More shelves"}</h3>
            <ul>
              {col.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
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
