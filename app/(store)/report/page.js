import { notFound } from "next/navigation";
import { socialMeta } from "../../../lib/site";
import ContactBand from "../../../components/ContactBand";
import { getSoftwareBySlug } from "../../../lib/software";

export const metadata = {
  title: "Report an issue",
  description:
    "Found a broken link or a wrong detail on SoftBazaar? Report it here — every report lands in the owner's inbox.",
  alternates: { canonical: "/report" },
  ...socialMeta("Report an issue | SoftBazaar", "Found a broken link or a wrong detail on SoftBazaar? Report it here — every report lands in the owner's inbox.", "/report"),
};

// The per-software report flow: every detail page links here with
// ?software=<slug>, and the shared contact form opens pre-set to
// "Report a problem" for that title. Without a slug it is the general
// report form.
export default async function ReportPage({ searchParams }) {
  const slug = typeof searchParams?.software === "string" ? searchParams.software : "";
  let entry = null;
  if (slug) {
    entry = await getSoftwareBySlug(slug);
    if (!entry) notFound();
  }
  return (
    <div style={{ paddingTop: 28 }}>
      <ContactBand
        compact
        defaultType="report"
        defaultSoftware={entry ? entry.name : ""}
        heading={
          entry
            ? `Report an issue with ${entry.name}`
            : "Report an issue"
        }
      />
    </div>
  );
}
