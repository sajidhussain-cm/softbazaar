import WishlistGrid from "../../../components/WishlistGrid";
import { getActiveSoftware } from "../../../lib/software";

export const metadata = {
  title: "Your wishlist",
  description:
    "Titles you saved on SoftBazaar, kept in your browser — no account needed.",
  alternates: { canonical: "/wishlist" },
  robots: { index: false, follow: true },
};

export default async function WishlistPage() {
  const all = await getActiveSoftware();
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Your wishlist</h1>
        <p>
          Everything you hearted, in one shelf. It lives in your browser,
          so it is here when you come back on this device.
        </p>
      </div>
      <section className="shelf" style={{ paddingTop: 22 }}>
        <WishlistGrid entries={all} />
      </section>
    </div>
  );
}
