"use client";
import { useState } from "react";

export default function SettingsForm({ initial }) {
  const [s, setS] = useState(initial);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setS((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings: s }),
    });
    setBusy(false);
    if (res.ok) {
      const data = await res.json();
      setS(data.settings);
      setNotice({ ok: true, text: "Settings saved. The store now uses them." });
    } else {
      setNotice({ ok: false, text: "Save failed — check you are still signed in." });
    }
  }

  return (
    <form className="panel-card" onSubmit={submit}>
      {notice ? <div className={`notice ${notice.ok ? "ok" : "err"}`}>{notice.text}</div> : null}
      <div className="field">
        <label>Site name</label>
        <input type="text" value={s.siteName} onChange={set("siteName")} required />
      </div>
      <div className="field">
        <label>Tagline</label>
        <input type="text" value={s.tagline} onChange={set("tagline")} />
      </div>
      <div className="field">
        <label>Site description (search engines &amp; sharing)</label>
        <textarea value={s.description} onChange={set("description")} />
      </div>
      <div className="field">
        <label>Contact email</label>
        <input type="email" value={s.contactEmail} onChange={set("contactEmail")} required />
      </div>
      <div className="field">
        <label>Google AdSense publisher ID</label>
        <input
          type="text"
          value={s.adsensePublisherId || ""}
          onChange={set("adsensePublisherId")}
          placeholder="ca-pub-…"
        />
        <p className="hint">
          Leave empty to keep advertising fully off — the ad positions on
          the store render nothing at all. Paste your publisher ID
          (ca-pub-…) and standard responsive ads start filling them.
        </p>
      </div>
      <div className="field">
        <label>Footer note</label>
        <textarea value={s.footerNote} onChange={set("footerNote")} />
      </div>
      <div className="field">
        <label className="check">
          <input
            type="checkbox"
            checked={!!s.announcement?.enabled}
            onChange={(e) => setS((v) => ({ ...v, announcement: { ...v.announcement, enabled: e.target.checked } }))}
          />
          Show the announcement bar
        </label>
      </div>
      <div className="field">
        <label>Announcement text</label>
        <input
          type="text"
          value={s.announcement?.text || ""}
          onChange={(e) => setS((v) => ({ ...v, announcement: { ...v.announcement, text: e.target.value } }))}
          placeholder="e.g. 25 new titles added this week — all official downloads."
        />
      </div>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
