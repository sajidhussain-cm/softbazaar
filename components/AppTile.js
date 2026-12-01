import { tileInitials } from "../lib/software";

// The app tile — v3 (Slate Glass). On the dark slate ground, every real
// product icon rests on a light tile bed (#F2F7FC, DESIGN.md) so brand
// marks keep their own colours and shapes — the bed is a frame, not a
// paint job. The monogram (initials on the entry's accent colour)
// survives only as the designed fallback for titles with no obtainable
// icon. Icons come from catalog-parts/icon-manifest.json via
// lib/software.js.
const SIZES = { sm: 44, md: 52, feat: 56, lg: 120 };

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
