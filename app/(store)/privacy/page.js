import { getSettings } from "../../../lib/settings";
import { socialMeta } from "../../../lib/site";

export const metadata = {
  title: "Privacy Policy",
  description: "How SoftBazaar handles your data: what is collected when you browse, subscribe or get in touch, and what is never done with it.",
  alternates: { canonical: "/privacy" },
  ...socialMeta("Privacy Policy | SoftBazaar", "How SoftBazaar handles your data: what is collected when you browse, subscribe or get in touch, and what is never done with it.", "/privacy"),
};

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Privacy Policy</h1>
        <p>Last updated: December 2026.</p>
      </div>
      <div className="prose">
        <p>
          {settings.siteName} is a catalogue website. You can browse and search
          the whole store without an account, and we do not ask for your name,
          email address or any other personal information to use it.
        </p>
        <h2>What we collect</h2>
        <ul>
          <li><strong>Basic server logs</strong> (pages visited, browser type, approximate region) kept by our hosting provider for security and reliability, and deleted in the ordinary course of operations.</li>
          <li><strong>Emails you send us.</strong> If you write to us, we keep your message and address so we can reply. We never sell or share them.</li>
          <li><strong>Newsletter signups.</strong> If you join the weekly letter, we store the email address you give us so the letter can be sent to you. It is never sold or shared.</li>
          <li><strong>Forms and reviews.</strong> If you suggest a title, report a problem or review a title, we store what you type in that form. Reviews appear on the site only after the owner approves them.</li>
          <li><strong>Download click counts.</strong> When a Download button is used, we count one click against that title. The count is a plain total per title, with no name or account attached to it.</li>
        </ul>
        <p>
          Your wishlist is kept only in your own browser on your device. It
          is not sent to {settings.siteName} and there is no account behind it.
        </p>
        <h2>Downloads</h2>
        <p>
          When you click a Download button you are taken to the software
          developer&apos;s own website or file servers. From that point, the
          developer&apos;s privacy policy applies to your download.{" "}
          {settings.siteName} does not see, store or handle the file. Every
          download link on this site points to the developer&apos;s or the
          official store&apos;s own page. We do not host files, and we do not
          link to pirated copies, cracks or file-sharing mirrors.
        </p>
        <h2>Cookies and advertising</h2>
        <p>
          The store itself sets no tracking cookies for visitors. The only
          cookie the site sets is a sign-in cookie for the owner&apos;s own
          admin panel. No advertising is
          currently enabled on {settings.siteName}. If advertising is enabled
          in the future, this policy will be updated first, and advertising
          partners may use cookies to serve and measure ads as described at
          that time.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about this policy:{" "}
          <a
            href={`mailto:${settings.contactEmail}`}
            style={{ color: "var(--tang-deep)", fontWeight: 600 }}
          >
            {settings.contactEmail}
          </a>
          . {settings.siteName} is operated by Sajid Hussain, based in Pakistan.
        </p>
      </div>
    </div>
  );
}
