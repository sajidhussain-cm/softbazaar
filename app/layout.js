// Storefront pages are cached at the edge and refreshed every 5 minutes
// (speed fix, 2026-12-23): before this, a root force-dynamic made every
// visitor wait for a fresh server render (cold load 5-6s). Admin settings
// or announcement changes appear within about 5 minutes. The admin console
// opts back into force-dynamic in its own layout, and admin APIs read
// cookies, so admin stays fresh and private.
export const revalidate = 300;
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { getSettings } from "../lib/settings";
import { SITE_URL } from "../lib/site";
import { jsonLdScript } from "../lib/json-ld";
import SwRegister from "../components/SwRegister";

const display = Archivo({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
});
const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

export const viewport = {
  themeColor: "#dceeff",
};

export async function generateMetadata() {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    verification: {
      google: "wjDg6l0_hOEXMZTgUWXMk5WvbMuEhHuuexEKktB4h-M",
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: s.siteName,
    },
    title: {
      default: `${s.siteName}: Software for your PC, straight from the developer`,
      template: `%s | ${s.siteName}`,
    },
    description: s.description,
    openGraph: {
      type: "website",
      siteName: s.siteName,
      title: `${s.siteName}: ${s.tagline}`,
      description: s.description,
      url: SITE_URL,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${s.siteName}: software for your PC` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${s.siteName}: ${s.tagline}`,
      description: s.description,
      images: ["/og-image.png"],
    },
  };
}

// Root shell only: fonts + base styles. The storefront chrome lives in
// app/(store)/layout.js and the admin console in app/admin/layout.js, so
// neither inherits the other's furniture.
export default async function RootLayout({ children }) {
  const s = await getSettings();
  // Site-wide structured data (SEO/GEO pass, 2026-12-20): who runs the
  // store and what the site is, so search engines and AI answers can
  // attribute the catalogue correctly. Facts only — the same name,
  // description and contact the pages themselves show.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: s.siteName,
        url: SITE_URL,
        logo: `${SITE_URL}/brand-mark.png`,
        description: s.description,
        email: s.contactEmail,
        founder: { "@type": "Person", name: "Sajid Hussain" },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: s.siteName,
        url: SITE_URL,
        description: s.description,
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
        />
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
