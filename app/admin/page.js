import Link from "next/link";
import { CATEGORIES } from "../../lib/categories";
import { getCatalog } from "../../lib/software";

export default async function AdminDashboard() {
  const catalog = await getCatalog();
  const active = catalog.filter((s) => s.active !== false);
  const featured = active.filter((s) => s.featured);
  const perCategory = CATEGORIES.map((c) => ({
    ...c,
    count: active.filter((s) => s.category === c.slug).length,
  }));

  return (
    <>
      <h1>Dashboard</h1>
      <p className="admin-sub">The state of the shelves, at a glance.</p>
      <div className="stat-grid">
        <div className="stat-card">
          <div className="num">{active.length}</div>
          <div className="lbl">Software titles live</div>
        </div>
        <div className="stat-card">
          <div className="num">{CATEGORIES.length}</div>
          <div className="lbl">Categories</div>
        </div>
        <div className="stat-card">
          <div className="num">{featured.length}</div>
          <div className="lbl">Featured titles</div>
        </div>
      </div>
      <div className="panel-card">
        <h2>Titles per category</h2>
        <table className="admin-table">
          <thead>
            <tr><th>Category</th><th>Live titles</th><th></th></tr>
          </thead>
          <tbody>
            {perCategory.map((c) => (
              <tr key={c.slug}>
                <td>{c.name}</td>
                <td>{c.count}</td>
                <td><Link href={`/category/${c.slug}`}>View shelf →</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="admin-sub">
        Add, edit or hide titles under <Link href="/admin/software">Software</Link>;
        brand text and the contact email live under{" "}
        <Link href="/admin/settings">Site settings</Link>.{" "}
        {catalog.length - active.length > 0
          ? `${catalog.length - active.length} title(s) are currently hidden.`
          : ""}
      </p>
    </>
  );
}
