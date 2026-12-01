import { tileInitials } from "../lib/software";

// The app tile — v2. When the entry has a real product icon (fetched by
// tests/fetch-icons.py into public/icons/ and recorded in
// catalog-parts/icon-manifest.json), the tile is a clean white frame
// holding the genuine logo. The monogram (initials on the entry's accent
// colour) survives only as the designed fallback for titles with no
// obtainable icon. See DESIGN.md ("The icon tile").
const SIZES = { sm: 44, md: 64, feat: 76, lg: 120 };

export default function AppTile({ entry, size = "md" }) {
  const px = SIZES[size] || SIZES.md;
  if (entry.icon) {
    return (
      <span className={`tile ${size} has-icon`}>
        <img
          src={entry.icon}
          alt=""
          width={px}
          height={px}
          loading="lazy"
          aria-hidden="true"
        />
      </span>
    );
  }
  return (
    <span
      className={`tile ${size} mono`}
      style={{ background: entry.accentColor || "#171512" }}
      aria-hidden="true"
    >
      {tileInitials(entry.name)}
    </span>
  );
}
