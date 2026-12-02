"use client";
import { useEffect, useState } from "react";

export default function SubscribersList() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/subscribers");
    if (!res.ok) return setError("Could not load the subscriber list.");
    const data = await res.json();
    setItems(data.subscribers || []);
  }
  useEffect(() => { load(); }, []);

  async function remove(id) {
    const res = await fetch("/api/admin/subscribers", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setItems((list) => list.filter((s) => s.id !== id));
  }

  if (error) return <p className="err">{error}</p>;
  if (!items) return <p className="admin-sub">Loading…</p>;

  return (
    <div className="panel-card">
      <p className="admin-sub">
        {items.length} {items.length === 1 ? "address" : "addresses"} on the list.{" "}
        <a href="/api/admin/subscribers/export">Download the CSV</a> to import
        into a mail service when you are ready to send.
      </p>
      {items.length ? (
        <table className="admin-table">
          <thead><tr><th>Email</th><th>Subscribed</th><th></th></tr></thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id}>
                <td>{s.email}</td>
                <td className="small">{new Date(s.createdAt).toLocaleString()}</td>
                <td>
                  <button type="button" className="btn danger" onClick={() => remove(s.id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="admin-sub" style={{ margin: 0 }}>
          No subscribers yet — signups from the storefront strip will land here.
        </p>
      )}
    </div>
  );
}
