"use client";
import { useEffect, useState } from "react";

const TYPE_LABELS = {
  request: "Software request",
  report: "Problem report",
  review: "Review / note",
};

export default function InboxList() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/inbox");
    if (!res.ok) return setError("Could not load the inbox.");
    const data = await res.json();
    setItems(data.submissions || []);
  }
  useEffect(() => { load(); }, []);

  async function remove(id) {
    const res = await fetch("/api/admin/inbox", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setItems((list) => list.filter((s) => s.id !== id));
  }

  if (error) return <p className="err">{error}</p>;
  if (!items) return <p className="admin-sub">Loading…</p>;
  if (!items.length)
    return (
      <div className="panel-card">
        <p className="admin-sub" style={{ margin: 0 }}>
          Nothing here yet. Requests, problem reports and notes from the
          storefront form will land on this page.
        </p>
      </div>
    );

  return (
    <div className="panel-card">
      <table className="admin-table">
        <thead>
          <tr><th>When</th><th>Type</th><th>From</th><th>About</th><th>Message</th><th></th></tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td className="small">{new Date(s.createdAt).toLocaleString()}</td>
              <td>{TYPE_LABELS[s.type] || s.type}</td>
              <td>
                {s.name}
                <br />
                <span className="small">{s.email}</span>
              </td>
              <td>{s.software || "—"}</td>
              <td style={{ maxWidth: 380, whiteSpace: "pre-wrap" }}>{s.message}</td>
              <td>
                <button type="button" className="btn danger" onClick={() => remove(s.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
