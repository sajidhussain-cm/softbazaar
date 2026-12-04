import { getSettings } from "../../../lib/settings";
import { socialMeta } from "../../../lib/site";
import { getActiveSoftware } from "../../../lib/software";
import { CATEGORIES } from "../../../lib/categories";

export const metadata = {
  title: "About",
  description: "What SoftBazaar is, what earns a place on its shelves, and how downloads work.",
  alternates: { canonical: "/about" },
  ...socialMeta("About SoftBazaar", "What SoftBazaar is, what earns a place on its shelves, and how downloads work.", "/about"),
};

export default async function AboutPage() {
  const settings = await getSettings();
  const all = await getActiveSoftware();
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>About {settings.siteName}</h1>
        <p>A small, honest software store for your PC.</p>
      </div>
      <div className="prose">
        <p>
          {settings.siteName} collects the best software for Windows, Mac and
          Linux in one place — the free essentials and the big paid names
          alike, currently {all.length} titles across {CATEGORIES.length}{" "}
          categories — and sends you straight to the developer&apos;s own
          download when you find something you want.
        </p>
        <h2>What earns a place here</h2>
        <ul>
          <li><strong>Its price is honest.</strong> Free titles are open source, freeware, or the official free version of a commercial product. Paid titles are welcome too — the famous names people actually look for — but they are always labelled Paid in plain sight, and any free trial noted is the maker&apos;s own, from the maker&apos;s own page. No trials dressed up as free software.</li>
          <li><strong>The download is official.</strong> Every Download button points at the developer&apos;s own servers, so you always get the latest, safest version — never a repacked copy from a file-sharing site.</li>
          <li><strong>It respects your machine.</strong> No bundled installers, no download managers, nothing that sneaks extra software onto your PC.</li>
        </ul>
        <h2>What {settings.siteName} is not</h2>
        <p>
          We do not host any files ourselves, and we never offer cracked,
          patched or “unlocked” versions of paid software. If a program costs
          money, the honest place to get it is from the people who made it.
        </p>
        <h2>Who runs it</h2>
        <p>
          {settings.siteName} is operated by Sajid Hussain, based in Pakistan.
          Questions, corrections and suggestions are welcome — see the Contact
          page.
        </p>
      </div>
    </div>
  );
}
