"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import AppTile from "./AppTile";
import { LicenseBadge } from "./SoftwareCard";

// The compare-any-two tool (retest Part 3a #6): pick any two titles
// on the shelves and their catalog facts render side by side — price,
// licence, platforms, size, version, and what each does well. Facts
// only, straight from the catalog; where a fact is not published by
// the developer it says so instead of guessing.
export default function ComparePicker({ entries, initialA = "", initialB = "" }) {
  const bySlug = useMemo(
    () => new Map(entries.map((e) => [e.slug, e])),
    [entries]
  );
  const [aSlug, setASlug] = useState(initialA);
  const [bSlug, setBSlug] = useState(initialB);
  const a = bySlug.get(aSlug) || null;
  const b = bySlug.get(bSlug) || null;
  const ready = a && b && a.slug !== b.slug;

  const options = (exclude) => (
    <>
      <option value="">Choose a title…</option>
      {entries.map((e) => (
        <option key={e.slug} value={e.slug} disabled={e.slug === exclude}>
          {e.name}
        </option>
      ))}
    </>
  );

  const priceOf = (e) =>
    e.price
      ? e.price
      : e.license === "Paid"
        ? "Paid"
        : e.license === "Paid · Free Trial"
          ? "Paid, free trial available"
          : "Free";

  const rows = ready
    ? [
        ["Price", priceOf(a), priceOf(b)],
        ["Licence", a.license, b.license],
        ["Platforms", a.platforms.join(", "), b.platforms.join(", ")],
        ["Download size", a.fileSize || "Not published by the developer", b.fileSize || "Not published by the developer"],
        ["Version", a.version || "Not listed", b.version || "Not listed"],
        ["Developer", a.developer, b.developer],
        ["In one line", a.tagline, b.tagline],
      ]
    : [];

  const side = (e) =>
    e ? (
      <div className="vs-side">
        <AppTile entry={e} size="md" />
        <div>
          <h3>
            <Link href={`/software/${e.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
              {e.name}
            </Link>
          </h3>
          <LicenseBadge license={e.license} />
        </div>
      </div>
    ) : (
      <div className="vs-side vs-empty">Pick a title</div>
    );

  return (
    <section className="compare-tool" aria-label="Compare any two titles">
      <div className="compare-pick-row">
        <label>
          First title
          <select value={aSlug} onChange={(e) => setASlug(e.target.value)}>
            {options(bSlug)}
          </select>
        </label>
        <span className="vs-mid" aria-hidden="true">
          VS
        </span>
        <label>
          Second title
          <select value={bSlug} onChange={(e) => setBSlug(e.target.value)}>
            {options(aSlug)}
          </select>
        </label>
      </div>
      {a && b && a.slug === b.slug ? (
        <p className="empty">Pick two different titles to compare them.</p>
      ) : null}
      {ready ? (
        <>
          <div className="vs-heads">
            {side(a)}
            <span className="vs-mid" aria-hidden="true">
              VS
            </span>
            {side(b)}
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="vs-table">
              <thead>
                <tr>
                  <th scope="col"> </th>
                  <th scope="col">{a.name}</th>
                  <th scope="col">{b.name}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, va, vb]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{va}</td>
                    <td>{vb}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">What it does well</th>
                  <td>
                    <ul className="feature-list" style={{ margin: 0 }}>
                      {(a.features || []).map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </td>
                  <td>
                    <ul className="feature-list" style={{ margin: 0 }}>
                      {(b.features || []).map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Full page</th>
                  <td>
                    <Link href={`/software/${a.slug}`}>Open {a.name} →</Link>
                  </td>
                  <td>
                    <Link href={`/software/${b.slug}`}>Open {b.name} →</Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
  );
}
