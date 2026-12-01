export const dynamic = "force-dynamic";
import localFont from "next/font/local";
import "./globals.css";
import { getSettings } from "../lib/settings";
import { SITE_URL } from "../lib/site";

// Slate Glass type system (DESIGN.md): Instrument Sans carries display,
// body and labels — the same variable file the dir-08 template shipped.
const sans = localFont({
  src: "./fonts/instrument-sans.woff2",
  weight: "400 700",
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata() {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${s.siteName} — Free software for your PC, straight from the developer`,
      template: `%s | ${s.siteName}`,
    },
    description: s.description,
    openGraph: {
      type: "website",
      siteName: s.siteName,
      title: `${s.siteName} — ${s.tagline}`,
      description: s.description,
      url: SITE_URL,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${s.siteName} — free software for your PC` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${s.siteName} — ${s.tagline}`,
      description: s.description,
      images: ["/og-image.png"],
    },
  };
}

// Root shell only: fonts + base styles. The storefront chrome lives in
// app/(store)/layout.js and the admin console in app/admin/layout.js, so
// neither inherits the other's furniture.
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
