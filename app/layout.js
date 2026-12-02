export const dynamic = "force-dynamic";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { getSettings } from "../lib/settings";
import { SITE_URL } from "../lib/site";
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
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: s.siteName,
    },
    title: {
      default: `${s.siteName} — Software for your PC, straight from the developer`,
      template: `%s | ${s.siteName}`,
    },
    description: s.description,
    openGraph: {
      type: "website",
      siteName: s.siteName,
      title: `${s.siteName} — ${s.tagline}`,
      description: s.description,
      url: SITE_URL,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${s.siteName} — software for your PC` }],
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
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
