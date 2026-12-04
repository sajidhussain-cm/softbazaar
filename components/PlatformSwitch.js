import Link from "next/link";

// The platform switch (owner decision, 2026-12-04): PC software and
// Android apps are two storefronts, never one mixed shelf. This
// segmented control sits near the top of the homepage, the Android
// storefront and /all; the visitor picks a side and everything below
// it — shelves, categories, counts — belongs to that side alone.
// `active` is "pc" or "android"; `pcHref` lets /all keep its own URL
// for the PC side (/all?platform=android carries the other).
export default function PlatformSwitch({ active = "pc", pcHref = "/", androidHref = "/android" }) {
  return (
    <nav className="platform-switch" aria-label="Choose a platform">
      <Link
        href={pcHref}
        className={active === "pc" ? "ps-opt on" : "ps-opt"}
        aria-current={active === "pc" ? "page" : undefined}
      >
        PC Software
      </Link>
      <Link
        href={androidHref}
        className={active === "android" ? "ps-opt on" : "ps-opt"}
        aria-current={active === "android" ? "page" : undefined}
      >
        Android Apps
      </Link>
    </nav>
  );
}
