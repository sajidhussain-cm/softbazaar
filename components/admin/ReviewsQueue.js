"use client";
import { useEffect, useState } from "react";

export default function ReviewsQueue({ names }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/reviews");
    if (!res.ok) return setError("Could not load the reviews.");
    const data = await res.json();
    setItems(data.reviews || []);
  }
  useEffect(() => { load(); }, []);

  async function act(id, action, status) {
    const res = await fetch("/api/admin/reviews", {
      method: action,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(status ? { id, status } : { id }),
    });
    if (res.ok) load();
  }

  if (error) return <p className="err">{error}</p>;
  if (!items) return <p className="admin-sub">Loading…</p>;
  if (!items.length)
    return (
      <div className="panel-card">
        <p className="admin-sub" style={{ margin: 0 }}>
          No reviews yet. Visitor reviews wait here for approval before
          they appear on a title&apos;s page — nothing is published
          unmoderated.
        </p>
      </div>
    );

  const pending = items.filter((r) => r.status === "pending");
  const settled = items.filter((r) => r.status !== "pending");
  const row = (r) => (
    <tr key={r.id}>
      <td className="small">{new Date(r.createdAt).toLocaleString()}</td>
      <td>{names[r.slug] || r.slug}</td>
      <td>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</td>
      <td>
        {r.name}
        <br />
        <span className="small" style={{ whiteSpace: "pre-wrap" }}>{r.comment}</span>
      </td>
      <td>{r.status}</td>
      <td>
        <span className="row-actions">
          {r.status !== "approved" ? (
            <button type="button" className="btn" onClick={() => act(r.id, "PATCH", "approved")}>Approve</button>
          ) : null}
          {r.status !== "rejected" ? (
            <button type="button" className="btn ghost" onClick={() => act(r.id, "PATCH", "rejected")}>Reject</button>
          ) : null}
          <button type="button" className="btn danger" onClick={() => act(r.id, "DELETE")}>Delete</button>
        </span>
      </td>
    </tr>
  );

  return (
    <>
      <div className="panel-card">
        <h2>Waiting for approval ({pending.length})</h2>
        {pending.length ? (
          <table className="admin-table">
            <thead><tr><th>When</th><th>Software</th><th>Stars</th><th>Review</th><th>Status</th><th></th></tr></thead>
            <tbody>{pending.map(row)}</tbody>
          </table>
        ) : <p className="admin-sub">The queue is clear.</p>}
      </div>
      {settled.length ? (
        <div className="panel-card">
          <h2>Decided</h2>
          <table className="admin-table">
            <thead><tr><th>When</th><th>Software</th><th>Stars</th><th>Review</th><th>Status</th><th></th></tr></thead>
            <tbody>{settled.map(row)}</tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
