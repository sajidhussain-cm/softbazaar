import { getSettings } from "../../../lib/settings";
import { socialMeta } from "../../../lib/site";
import ContactBand from "../../../components/ContactBand";
import NewsletterForm from "../../../components/NewsletterForm";

export const metadata = {
  title: "Contact",
  description: "Get in touch with SoftBazaar — suggest a title, report a broken link, or ask a question.",
  alternates: { canonical: "/contact" },
  ...socialMeta("Contact SoftBazaar", "Get in touch with SoftBazaar — suggest a title, report a broken link, or ask a question.", "/contact"),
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
        <h2>The weekly shelf letter</h2>
        <p>
          Prefer to hear about new titles by email? Join the weekly letter —
          one short email a week with the best new additions, and nothing
          else.
        </p>
        <NewsletterForm source="contact" />
      </div>
      <div style={{ marginTop: 36 }}>
        <ContactBand compact heading="Send a message instead" />
      </div>
    </div>
  );
}
