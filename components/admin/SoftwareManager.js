"use client";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES } from "../../lib/categories";
import { ANDROID_CATEGORIES } from "../../lib/android-categories";
import { ANDROID_GAME_CATEGORIES, PC_GAME_CATEGORIES } from "../../lib/game-categories";

const LICENSES = ["Open Source", "Free", "Free version", "Paid", "Paid · Free Trial"];
const emptyForm = {
  name: "", slug: "", category: CATEGORIES[0].slug, tagline: "", description: "",
  features: "", license: "Free", platforms: "Windows", developer: "",
  downloadUrl: "", accentColor: "#171512", featured: false, active: true,
  version: "", fileSize: "", windowsVersions: "",
  androidCategory: "", gameCategory: "", affiliateUrl: "",
};

function toForm(e) {
  return {
    ...emptyForm,
    ...e,
    features: (e.features || []).join("\n"),
    platforms: (e.platforms || ["Windows"]).join(", "),
  };
}
function fromForm(f) {
  return {
    ...f,
    slug: f.slug.trim().toLowerCase(),
    features: f.features.split("\n").map((s) => s.trim()).filter(Boolean),
    platforms: f.platforms.split(",").map((s) => s.trim()).filter(Boolean),
  };
}

export default function SoftwareManager() {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | slug
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/software");
    const data = await res.json();
    setItems(data.software || []);
  }
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => {
    if (!items) return [];
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((e) => `${e.name} ${e.developer} ${e.category}`.toLowerCase().includes(needle));
  }, [items, q]);

  async function save(nextItems, msg) {
    setBusy(true);
    const res = await fetch("/api/admin/software", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ software: nextItems }),
    });
    setBusy(false);
    if (res.ok) {
      const data = await res.json();
      setItems(data.software);
      setNotice({ ok: true, text: msg });
    } else {
      const data = await res.json().catch(() => ({}));
      setNotice({ ok: false, text: data.error || "Save failed." });
    }
  }

  function toggle(slug, key) {
    const fixed = items.map((e) => {
      if (e.slug !== slug) return e;
      const current = key === "active" ? e.active !== false : !!e.featured;
      return { ...e, [key]: !current };
    });
    save(fixed, "Saved.");
  }

  function startEdit(e) {
    setEditing(e ? e.slug : "new");
    setForm(e ? toForm(e) : emptyForm);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitForm(ev) {
    ev.preventDefault();
    const entry = fromForm(form);
    if (!entry.name || !entry.slug || !entry.downloadUrl) {
      setNotice({ ok: false, text: "Name, slug and download URL are required." });
      return;
    }
    let next;
    if (editing === "new") {
      if (items.some((e) => e.slug === entry.slug)) {
        setNotice({ ok: false, text: `Slug “${entry.slug}” is already in use.` });
        return;
      }
      next = [...items, entry];
    } else {
      next = items.map((e) => (e.slug === editing ? entry : e));
    }
    await save(next, editing === "new" ? `Added ${entry.name}.` : `Saved ${entry.name}.`);
    setEditing(null);
  }

  function remove(e) {
    if (!window.confirm(`Delete ${e.name} from the catalog? This cannot be undone.`)) return;
    save(items.filter((x) => x.slug !== e.slug), `Deleted ${e.name}.`);
  }

  const set = (k) => (ev) => setForm((f) => ({ ...f, [k]: ev.target.type === "checkbox" ? ev.target.checked : ev.target.value }));

  return (
    <>
      {notice ? <div className={`notice ${notice.ok ? "ok" : "err"}`}>{notice.text}</div> : null}

      {editing !== null ? (
        <form className="panel-card" onSubmit={submitForm}>
          <h2>{editing === "new" ? "Add software" : `Edit — ${form.name}`}</h2>
          <div className="form-grid">
            <div className="field"><label>Name</label><input type="text" value={form.name} onChange={set("name")} required /></div>
            <div className="field"><label>Slug (URL)</label><input type="text" value={form.slug} onChange={set("slug")} required placeholder="e.g. vlc-media-player" /></div>
            <div className="field"><label>Category</label>
              <select value={form.category} onChange={set("category")}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div className="field"><label>License</label>
              <select value={form.license} onChange={set("license")}>
                {LICENSES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="field full"><label>Tagline</label><input type="text" value={form.tagline} onChange={set("tagline")} /></div>
            <div className="field full"><label>Description</label><textarea value={form.description} onChange={set("description")} /></div>
            <div className="field full"><label>Features (one per line)</label><textarea value={form.features} onChange={set("features")} /></div>
            <div className="field"><label>Developer</label><input type="text" value={form.developer} onChange={set("developer")} /></div>
            <div className="field"><label>Tile colour (hex)</label><input type="text" value={form.accentColor} onChange={set("accentColor")} placeholder="#F04E12" /></div>
            <div className="field full"><label>Platforms (comma separated)</label><input type="text" value={form.platforms} onChange={set("platforms")} /></div>
            <div className="field"><label>Version (only if the maker states it)</label><input type="text" value={form.version || ""} onChange={set("version")} placeholder="e.g. 3.0.24" /></div>
            <div className="field"><label>Download size (only if the maker states it)</label><input type="text" value={form.fileSize || ""} onChange={set("fileSize")} placeholder="e.g. 44 MB" /></div>
            <div className="field full"><label>Windows versions (only if the maker states them)</label><input type="text" value={form.windowsVersions || ""} onChange={set("windowsVersions")} placeholder="e.g. Windows 10 or later" /></div>
            {form.category === "android-apps" ? (
              <div className="field"><label>Android shelf</label>
                <select value={form.androidCategory || ""} onChange={set("androidCategory")}>
                  <option value="">— choose a shelf —</option>
                  {ANDROID_CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
            ) : null}
            {form.category === "pc-games" || form.category === "android-games" ? (
              <div className="field"><label>Game genre</label>
                <select value={form.gameCategory || ""} onChange={set("gameCategory")}>
                  <option value="">— choose a genre —</option>
                  {(form.category === "pc-games" ? PC_GAME_CATEGORIES : ANDROID_GAME_CATEGORIES).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
            ) : null}
            <div className="field full"><label>Official download URL</label><input type="url" value={form.downloadUrl} onChange={set("downloadUrl")} required />
              <span className="hint">Must be the developer&apos;s own download link — nothing else is allowed on the shelves.</span></div>
            <div className="field full"><label>Affiliate URL (optional — leave empty)</label><input type="url" value={form.affiliateUrl || ""} onChange={set("affiliateUrl")} placeholder="Only when a partner program exists" />
              <span className="hint">When set, the download gateway sends visitors here instead of the official URL. Empty = the official URL is used, as always.</span></div>
          </div>
          <div className="row-actions" style={{ marginBottom: 14 }}>
            <label className="check"><input type="checkbox" checked={!!form.featured} onChange={set("featured")} /> Featured on home page</label>
            <label className="check"><input type="checkbox" checked={form.active !== false} onChange={set("active")} /> Live on the store</label>
          </div>
          <div className="row-actions">
            <button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : "Save software"}</button>
            <button className="btn ghost" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="panel-card">
          <div className="row-actions" style={{ justifyContent: "space-between", marginBottom: 14 }}>
            <input
              type="search" placeholder="Search titles…" value={q} onChange={(e) => setQ(e.target.value)}
              style={{ font: "inherit", fontSize: 14.5, padding: "9px 12px", border: "1px solid var(--line-dark)", borderRadius: 9, minWidth: 240 }}
              aria-label="Search titles"
            />
            <button className="btn" onClick={() => startEdit(null)}>+ Add software</button>
          </div>
          {items === null ? (
            <p>Loading the shelves…</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr><th>Title</th><th>Category</th><th>Live</th><th>Featured</th><th></th></tr>
              </thead>
              <tbody>
                {shown.map((e) => (
                  <tr key={e.slug}>
                    <td>
                      <span className="admin-title-cell">
                        {e.icon ? (
                          <img className="admin-thumb" src={e.icon} alt="" width={34} height={34} />
                        ) : (
                          <span className="admin-thumb mono" style={{ background: e.accentColor || "#171512" }}>
                            {(e.name || "?").slice(0, 1)}
                          </span>
                        )}
                        <span><strong>{e.name}</strong><br /><span style={{ color: "var(--ink-faint)", fontSize: 12.5 }}>{e.slug}</span></span>
                      </span>
                    </td>
                    <td>{CATEGORIES.find((c) => c.slug === e.category)?.name || e.category}</td>
                    <td>
                      <label className="toggle">
                        <input type="checkbox" checked={e.active !== false} onChange={() => toggle(e.slug, "active")} aria-label={`${e.name} live on store`} />
                        <span className="track" />
                      </label>
                    </td>
                    <td>
                      <label className="toggle">
                        <input type="checkbox" checked={!!e.featured} onChange={() => toggle(e.slug, "featured")} aria-label={`${e.name} featured`} />
                        <span className="track" />
                      </label>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="btn ghost small" onClick={() => startEdit(e)}>Edit</button>
                        <button className="btn danger small" onClick={() => remove(e)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!shown.length ? <tr><td colSpan={5}>No titles match.</td></tr> : null}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
