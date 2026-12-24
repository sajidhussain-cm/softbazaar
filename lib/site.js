// ── Central site configuration ─────────────────────────────────────────────
// Change SITE_NAME here and the whole site (header, titles, footer, admin)
// follows. Values here are the built-in defaults; anything the owner edits
// in /admin overrides them via lib/settings.js.
export const SITE_NAME = "SoftBazaar";
export const SITE_TAGLINE = "Software for your PC & phone, straight from the developer";
export const SITE_DESCRIPTION =
  "SoftBazaar: free and paid software, apps and games for Windows, Mac, Linux and Android, every download straight from the developer. No bundles, no tricks.";
// Placeholder until the production deploy assigns the real domain.
export const SITE_URL = "https://softbazaar.vercel.app";

// Per-page social metadata (polish round, 2026-12-04): without this,
// every page inherited the root layout's generic Open Graph block —
// the homepage's title, description and URL on every share card. Each
// page now passes its own title, description and path, so a shared
// link shows the page itself. The image stays the one branded card.
export function socialMeta(title, description, path) {
  return {
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: `${SITE_URL}${path}`,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME}: software for your PC`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}
// Meta descriptions longer than ~160 characters get cut off in search
// results mid-sentence. Trim at a word boundary so category and software
// pages show a clean snippet (Advanced SEO + GEO pass, 2026-12-24).
export function trimDescription(text, max = 160) {
  if (!text || text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,;:]$/, "")}.`;
}
export const CONTACT_EMAIL = "sajidhussaingg25@gmail.com";
