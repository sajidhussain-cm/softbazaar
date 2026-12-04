import { Suspense } from "react";
import Header from "../../components/Header";
import ChipRail from "../../components/ChipRail";
import NavProgress from "../../components/NavProgress";
import Footer from "../../components/Footer";
import AdSlot from "../../components/AdSlot";
import { getSettings } from "../../lib/settings";

// Storefront shell: announcement bar, the (non-sticky) header, then the
// sticky category chip rail — a sibling of the header, because a sticky
// element can only travel within its parent's box; the rail works out
// the active shelf from the live route on the client. Then page content,
// the end-of-page ad position, footer. The admin panel lives outside
// this group and gets its own console shell.
export default async function StoreLayout({ children }) {
  // The header no longer needs catalogue counts (the counts pill was
  // removed on the owner's word, 2026-12-04), so the layout only reads
  // the settings now.
  const settings = await getSettings();

  return (
    <>
      {settings.announcement?.enabled && settings.announcement?.text ? (
        <div className="announce">{settings.announcement.text}</div>
      ) : null}
      <Suspense fallback={null}>
        <NavProgress />
      </Suspense>
      <Header siteName={settings.siteName} />
      <ChipRail />
      <main>{children}</main>
      <div className="wrap">
        <AdSlot variant="pageend" />
      </div>
      <Footer settings={settings} />
    </>
  );
}
