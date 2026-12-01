import Link from "next/link";

// 404 in the Slate Glass identity (DESIGN.md). Renders inside the root
// shell only, so it carries its own brand lockup.
export default function NotFound() {
  return (
    <div className="nf">
      <div className="nf-in">
        <span className="brand-tile lg">
          <img src="/brand-mark.png" alt="" width={40} height={40} />
        </span>
        <h1>That shelf is empty</h1>
        <p>
          The page you are looking for is not on SoftBazaar. The software
          is all still here, though — start from the front of the store.
        </p>
        <Link className="dl-btn" href="/">
          Back to the store
        </Link>
      </div>
    </div>
  );
}
