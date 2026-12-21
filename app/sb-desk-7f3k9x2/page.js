import Link from "next/link";
import { CATEGORIES } from "../../lib/categories";
import { getCatalog } from "../../lib/software";
import { getDownloadCounts, getReviews, getSubmissions, getSubscribers } from "../../lib/store";

export default async function AdminDashboard() {
  const catalog = await getCatalog();
  const active = catalog.filter((s) => s.active !== false);
  const featured = active.filter((s) => s.featured);
  const counts = await getDownloadCounts();
  const nameBySlug = Object.fromEntries(catalog.map((e) => [e.slug, e.name]));
  const topDownloads = Object.entries(counts)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  const totalDownloads = Object.values(counts).reduce((a, b) => a + b, 0);
  const pendingReviews = (await getReviews()).filter((r) => r.status === "pending").length;
  const inboxCount = (await getSubmissions()).length;
  const subscriberCount = (await getSubscribers()).length;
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
        <div className="stat-card">
          <div className="num">{totalDownloads}</div>
          <div className="lbl">Downloads via the gateway</div>
        </div>
        <div className="stat-card">
          <div className="num">{inboxCount}</div>
          <div className="lbl">Inbox messages</div>
        </div>
        <div className="stat-card">
          <div className="num">{pendingReviews}</div>
          <div className="lbl">Reviews waiting for approval</div>
        </div>
        <div className="stat-card">
          <div className="num">{subscriberCount}</div>
          <div className="lbl">Newsletter subscribers</div>
        </div>
      </div>
      {topDownloads.length ? (
        <div className="panel-card">
          <h2>Top downloads</h2>
          <table className="admin-table">
            <thead>
              <tr><th>Software</th><th>Downloads</th><th></th></tr>
            </thead>
            <tbody>
              {topDownloads.map(([slug, n]) => (
                <tr key={slug}>
                  <td>{nameBySlug[slug] || slug}</td>
                  <td>{n}</td>
                  <td><Link href={`/software/${slug}`}>View page →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="admin-sub">
            Counted at SoftBazaar&apos;s own download gateway, free titles
            only; paid titles link straight to the maker, so they are not
            counted here.
          </p>
        </div>
      ) : null}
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
        Add, edit or hide titles under <Link href="/sb-desk-7f3k9x2/software">Software</Link>;
        brand text and the contact email live under{" "}
        <Link href="/sb-desk-7f3k9x2/settings">Site settings</Link>.{" "}
        {catalog.length - active.length > 0
          ? `${catalog.length - active.length} title(s) are currently hidden.`
          : ""}
      </p>
    </>
  );
}
