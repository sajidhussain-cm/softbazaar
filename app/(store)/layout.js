import { headers } from "next/headers";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { getSettings } from "../../lib/settings";

// Storefront shell: announcement bar, sticky header (with the chip rail's
// active state derived from the path the middleware stamps on the request),
// page content, footer. The admin panel lives outside this group and gets
// its own console shell.
export default async function StoreLayout({ children }) {
  const settings = await getSettings();
  const pathname = headers().get("x-pathname") || "/";
  let active = null;
  if (pathname === "/") active = "home";
  else if (pathname.startsWith("/category/")) active = pathname.split("/")[2];

  return (
    <>
      <div className="glow" aria-hidden="true" />
      {settings.announcement?.enabled && settings.announcement?.text ? (
        <div className="announce">{settings.announcement.text}</div>
      ) : null}
      <Header siteName={settings.siteName} active={active} />
      <main>{children}</main>
      <Footer settings={settings} />
    </>
  );
}
