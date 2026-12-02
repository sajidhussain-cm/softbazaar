// Monogram tile initials, per DESIGN.md: acronyms render "Vl"-style
// (first letter up, rest down), multi-word names use the first letters
// of the first two words, single words use their first two letters.
// Dependency-free so client components (AppTile) can import it without
// pulling the server data layer into the browser bundle.
// Monogram tile initials, per DESIGN.md: acronyms render "Vl"-style
// (first letter up, rest down), multi-word names use the first letters of
// the first two words, single words use their first two letters.
export function tileInitials(name) {
  const clean = String(name || "?").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  const w = words[0] || "?";
  if (w.length >= 2 && w === w.toUpperCase() && /[A-Z]/.test(w))
    return w[0] + w.slice(1, 2).toLowerCase();
  return w.slice(0, 2).replace(/^./, (c) => c.toUpperCase());
}
