import Header from "../../components/Header";
import Footer from "../../components/Footer";
import AdSlot from "../../components/AdSlot";
import { getSettings } from "../../lib/settings";
import { getActiveSoftware } from "../../lib/software";

// Storefront shell: announcement bar, sticky header (its chip rail works
// out the active shelf from the live route on the client), page content,
// the end-of-page ad position, footer. The admin panel lives outside
// this group and gets its own console shell.
export default async function StoreLayout({ children }) {
  const settings = await getSettings();
  const all = await getActiveSoftware();

  return (
    <>
      {settings.announcement?.enabled && settings.announcement?.text ? (
        <div className="announce">{settings.announcement.text}</div>
      ) : null}
      <Header siteName={settings.siteName} totalCount={all.length} />
      <main>{children}</main>
      <div className="wrap">
        <AdSlot variant="pageend" />
      </div>
      <Footer settings={settings} />
    </>
  );
}
