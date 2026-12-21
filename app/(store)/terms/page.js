import { getSettings } from "../../../lib/settings";
import { socialMeta } from "../../../lib/site";

export const metadata = {
  title: "Terms of Use",
  description: "The terms for using SoftBazaar: what the store is, how downloads work, and the plain rules that keep every listing honest.",
  alternates: { canonical: "/terms" },
  ...socialMeta("Terms of Use | SoftBazaar", "The terms for using SoftBazaar: what the store is, how downloads work, and the plain rules that keep every listing honest.", "/terms"),
};

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Terms of Use</h1>
        <p>Last updated: December 2026.</p>
      </div>
      <div className="prose">
        <h2>The service</h2>
        <p>
          {settings.siteName} is a directory of free and paid software. Every
          free title listed is, to the best of our knowledge at the time of
          listing, available free of charge from its developer as open-source
          software, freeware, or an official free version; paid titles are
          labelled as paid and are sold by their developers under their own
          terms. Listings are provided for information only.
        </p>
        <h2>Downloads and third-party software</h2>
        <p>
          {settings.siteName} does not host, distribute or modify any software
          files. All downloads take place on the developers&apos; own servers
          and are governed by each developer&apos;s licence terms, which you
          agree to when you install their software. We check every link before
          listing and re-check them regularly, but we cannot guarantee that
          third-party sites or files will never change.
        </p>
        <h2>Official links only, no piracy</h2>
        <p>
          Every download and store link on {settings.siteName} points to the
          software developer&apos;s own website or to an official store
          listing, such as Google Play, Steam, Epic or the publisher&apos;s
          own store. {settings.siteName} does not host software files and
          does not offer, link to or help anyone find pirated copies, cracks,
          key generators, licence bypasses or repacked installers. Paid
          software stays paid: where a title costs money, the listing says so
          and the purchase happens with the developer or the official store,
          never here. If you find a link on this site that does not lead to
          an official source, please report it through the contact page and
          it will be checked and removed if it is wrong.
        </p>
        <h2>Trademarks</h2>
        <p>
          All software names, product names and trademarks mentioned on this
          site belong to their respective owners. Their use here is purely
          descriptive, to identify the software, and does not imply any
          affiliation with, or endorsement by, the trademark owners.
        </p>
        <h2>Accuracy and liability</h2>
        <p>
          We work to keep descriptions accurate and links working, and we
          remove or correct entries when we learn they are wrong. The site is
          provided “as is”, without warranties of any kind; you install
          software at your own discretion, as with any download from the
          internet.
        </p>
        <h2>Contact</h2>
        <p>
          {settings.siteName} is operated by Sajid Hussain, based in Pakistan.
          Contact: {settings.contactEmail}.
        </p>
      </div>
    </div>
  );
}
