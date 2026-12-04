import { Suspense } from "react";
import Header from "../../components/Header";
import ChipRail from "../../components/ChipRail";
import NavProgress from "../../components/NavProgress";
import Footer from "../../components/Footer";
import AdSlot from "../../components/AdSlot";
import { getSettings } from "../../lib/settings";
import { getActiveSoftware } from "../../lib/software";

// Storefront shell: announcement bar, the (non-sticky) header, then the
// sticky category chip rail — a sibling of the header, because a sticky
// element can only travel within its parent's box; the rail works out
// the active shelf from the live route on the client. Then page content,
// the end-of-page ad position, footer. The admin panel lives outside
// this group and gets its own console shell.
export default async function StoreLayout({ children }) {
  // Independent reads in parallel — sequential awaits doubled the
  // database wait on every page (retest #9/N4).
  const [settings, all] = await Promise.all([
    getSettings(),
    getActiveSoftware(),
  ]);

  return (
    <>
      {settings.announcement?.enabled && settings.announcement?.text ? (
        <div className="announce">{settings.announcement.text}</div>
      ) : null}
      <Suspense fallback={null}>
        <NavProgress />
      </Suspense>
      <Header
        siteName={settings.siteName}
        pcCount={all.filter((s) => !["android-apps", "pc-games", "android-games"].includes(s.category)).length}
        androidCount={all.filter((s) => s.category === "android-apps").length}
        gamesCount={all.filter((s) => s.category === "pc-games" || s.category === "android-games").length}
      />
      <ChipRail />
      <main>{children}</main>
      <div className="wrap">
        <AdSlot variant="pageend" />
      </div>
      <Footer settings={settings} />
    </>
  );
}
