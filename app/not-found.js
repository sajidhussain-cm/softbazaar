import Link from "next/link";
import NotFoundContent from "../components/NotFoundContent";
import { SITE_NAME } from "../lib/site";

export const metadata = { title: "Page not found" };

// Top-level 404 (unknown URLs outside the store routes): the root
// layout carries no store chrome, so this page brings its own brand
// header and footer line around the shared 404 body.
export default function RootNotFound() {
  return (
    <>
      <header className="site-header">
        <div className="wrap header-row">
          <Link className="brand" href="/" aria-label={`${SITE_NAME} home`}>
            <img className="brand-mark" src="/brand-mark.png" alt="" width={42} height={42} />
            <span className="brand-name">
              Soft<em>Bazaar</em>
            </span>
          </Link>
          <nav className="header-links" aria-label="Site">
            <Link href="/all">All software</Link>
            <Link href="/guides">Guides</Link>
            <Link href="/compare">Comparisons</Link>
            <Link href="/about">About</Link>
          </nav>
        </div>
      </header>
      <main>
        <NotFoundContent />
      </main>
    </>
  );
}
