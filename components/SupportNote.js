// The support note (commission setup, 2026-12-04): one small, honest
// line on every detail page. When a visitor reaches a developer
// through SoftBazaar's links, some partners may pay this site a small
// commission, and some offer visitors a discount through such links —
// the wording stays conditional on purpose: no specific discount or
// commission is claimed for any title, because none is promised.
// The structure for earning it (the gateway's affiliateUrl support)
// exists; the note simply tells the truth about how it would work.
export default function SupportNote() {
  return (
    <p className="support-note">
      Going through SoftBazaar&rsquo;s links helps keep this store free.
      For some partners we may earn a small commission at no extra cost
      to you, and some partners offer visitors a discount through links
      like these — either way, the price you pay is never higher for
      coming from here.
    </p>
  );
}
