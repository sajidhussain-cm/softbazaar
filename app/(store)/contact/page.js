import { getSettings } from "../../../lib/settings";

export const metadata = {
  title: "Contact",
  description: "Get in touch with SoftBazaar — suggest a title, report a broken link, or ask a question.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Contact</h1>
        <p>Suggest a title, report a broken download, or just say hello.</p>
      </div>
      <div className="prose">
        <p>
          The fastest way to reach us is email:{" "}
          <a href={`mailto:${settings.contactEmail}`} style={{ color: "var(--tang-deep)", fontWeight: 600 }}>
            {settings.contactEmail}
          </a>
        </p>
        <h2>Suggesting software</h2>
        <p>
          We add new titles every week. A suggestion is most likely to make
          the shelves if the developer offers a direct download from their
          own site and the price is honest — free software (open source,
          freeware, or an official free version), or a paid title worth
          listing as paid, clearly labelled. Download portals and repacked
          copies are never listed.
        </p>
        <h2>Broken link?</h2>
        <p>
          Developers move files from time to time. If a Download button ever
          leads nowhere, tell us which title it was and we will fix or remove
          it — working links are the whole point of this store.
        </p>
        <h2>Developers</h2>
        <p>
          If your software is listed here and you would like the entry changed
          or removed, write to us and we will act on it promptly.
        </p>
      </div>
    </div>
  );
}
