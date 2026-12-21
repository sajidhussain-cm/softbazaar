// Serialize structured data for an inline <script type="application/ld+json">
// tag. JSON.stringify alone is not enough: a string value containing
// "</script>" would close the tag early and let the rest of the value
// run as page markup. Escaping "<" as \u003c keeps the JSON identical
// for parsers (it is the same character once parsed) while making a
// tag breakout impossible. Use this for every JSON-LD script.
export function jsonLdScript(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
