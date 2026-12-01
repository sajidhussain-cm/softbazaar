import { tileInitials } from "../lib/software";

// The signature monogram tile — rendered in code, never a hotlinked logo.
// See DESIGN.md ("The app tile").
export default function AppTile({ entry, size = "md" }) {
  return (
    <span
      className={`tile ${size}`}
      style={{ background: entry.accentColor || "#171512" }}
      aria-hidden="true"
    >
      {tileInitials(entry.name)}
    </span>
  );
}
